---
title: "Hybrid cloud DNS"
authors: simonpainter
tags:
  - dns
  - azure
  - aws
date: 2026-12-01
---

Last week I took some time out to attend the Infoblox Customer Advisory Board in Amsterdam. It was a pretty intense two days with a lot of discussion about what Infoblox is doing well and what they could do more of. I've already mentioned some of the outputs in a post about [Infoblox Threat Detection in AWS and GCP](same-threat-intelligence-different-plumbing-infoblox-google-cloud-aws.md). One of the topics that came up was the lack of a good reference architecture for hybrid cloud.

<!-- truncate -->

![Infoblox CAB](img/infoblox-cab.png)

A little while ago I was looking for a good reference architecture for hybrid cloud DNS. It seems that there is a good one from [Microsoft Azure](https://learn.microsoft.com/en-us/azure/architecture/hybrid/hybrid-dns-infra), a good one from [AWS](https://docs.aws.amazon.com/prescriptive-guidance/latest/patterns/set-up-dns-resolution-for-hybrid-networks-in-a-multi-account-aws-environment.html), and also a pretty good one for [Google Cloud](https://docs.cloud.google.com/dns/docs/best-practices). What I couldn't find though was a comprehensive reference architecture that covers hybrid cloud DNS across multiple cloud providers. This is an area where [Infoblox can add significant value](https://insights.infoblox.com/resources-reference-architectures/infoblox-reference-architecture-infoblox-in-the-enterprise-architecture), given their expertise in DNS and hybrid cloud environments.

## Four documents with four different agendas

Each of the four is a different kind of document, and it shows. The Azure architecture is a connectivity subscription design: DNS Private Resolver sits in a shared services VNet, forwarding rulesets point at on-premises, and Azure Firewall sits in the resolution path as a DNS proxy. The AWS pattern is a multi-account plumbing exercise, with Route 53 Resolver inbound and outbound endpoints in a Shared Services VPC and the rules and private hosted zones shared out through AWS RAM or bundled into Route 53 Profiles. The Google Cloud guidance is the most direct about the overall model: use two authoritative DNS systems, conditional forwarding both ways, and a single designated VPC for outbound forwarding. The Infoblox document is a positioning piece more than a design. It argues for DDI - DNS, DHCP and IP address management - as a governed control plane over whatever data planes you keep, whether that's Active Directory DNS, the cloud native services or their own NIOS-X appliances.

The challenge with hybrid cloud DNS is that each cloud provider has its own service and they're pretty sure theirs is the best. Neither Azure, AWS, nor GCP are going to provide a solution that seamlessly integrates with the others, outside of the accepted standards of DNS resolution. For many organisations already operating on-premises DNS (BIND, or more likely Active Directory integrated DNS) there is a strong incentive to keep the environments consistent within those environments and then use the DNS standards based forwarding to connect between them. This already creates a design choice between having a hub and spoke forwarding topology or a full mesh of forwarding.

In the hub and spoke model the on-premises DNS estate acts as the hub, forwarding queries to each cloud and receiving forwards back from them, but the clouds never talk to each other directly.

```mermaid
graph TD
  accTitle: Hub and spoke DNS forwarding topology
  accDescr: On-premises DNS forwards queries to Azure DNS, AWS Route 53 and Google Cloud DNS, and each cloud forwards queries back to on-premises DNS. The clouds do not forward to each other.
  onPremDNS[On-Prem DNS]
  azureDNS[Azure DNS]
  awsDNS[AWS Route 53]
  gcpDNS[Google Cloud DNS]  
  onPremDNS -->|DNS Forwarding| azureDNS
  onPremDNS -->|DNS Forwarding| awsDNS
  onPremDNS -->|DNS Forwarding| gcpDNS
  azureDNS -->|DNS Forwarding| onPremDNS
  awsDNS -->|DNS Forwarding| onPremDNS
  gcpDNS -->|DNS Forwarding| onPremDNS
```

In the full mesh every environment forwards directly to every other environment, which saves a hop between clouds at the cost of far more forwarding rules to maintain.

```mermaid
graph TD
  accTitle: Full mesh DNS forwarding topology
  accDescr: On-premises DNS, Azure DNS, AWS Route 53 and Google Cloud DNS all forward queries directly to each other, forming a full mesh of bidirectional DNS forwarding.
  onPremDNS[On-Prem DNS]
  azureDNS[Azure DNS]
  awsDNS[AWS Route 53]
  gcpDNS[Google Cloud DNS]  
  onPremDNS -->|DNS Forwarding| azureDNS
  onPremDNS -->|DNS Forwarding| awsDNS
  onPremDNS -->|DNS Forwarding| gcpDNS
  azureDNS -->|DNS Forwarding| onPremDNS
  awsDNS -->|DNS Forwarding| onPremDNS
  gcpDNS -->|DNS Forwarding| onPremDNS
  azureDNS -->|DNS Forwarding| awsDNS
  azureDNS -->|DNS Forwarding| gcpDNS
  awsDNS -->|DNS Forwarding| azureDNS
  awsDNS -->|DNS Forwarding| gcpDNS
  gcpDNS -->|DNS Forwarding| azureDNS
  gcpDNS -->|DNS Forwarding| awsDNS
```

## The topology argument is settled anyway

Full mesh is an administrative overhead and can be difficult to maintain, but it turns out the choice isn't really yours to make. All three hyperscaler architectures converge on the same shape: one shared network holds the resolution endpoints and everything else points at it. Azure puts DNS Private Resolver in a shared services VNet, AWS puts both Resolver endpoints in a Shared Services VPC, and Google goes further and requires a single designated VPC for outbound forwarding, because responses from on-premises can only route back to the VPC the query came from. Every other VPC reaches on-premises through DNS peering with the designated one. The forwarding topology is hub and spoke whether you like it or not; on Google Cloud the full mesh is more than a headache, it's effectively unsupported.

## Where they all agree

Nobody suggests a single source of DNS truth. Google says it outright - use a hybrid approach with two authoritative DNS systems - while Azure assumes on-premises DNS stays authoritative for on-premises zones with rulesets forwarding each way, and AWS mirrors that with Resolver rules out and inbound endpoints in. Infoblox is the only one that separates the question: keep multiple data planes, with Active Directory DNS serving AD zones and cloud DNS serving cloud zones, but put one control plane over the lot so zone ownership, IP address management and policy live in one place. The hyperscaler documents solve the forwarding; Infoblox is solving the governance of what's being forwarded.

They also agree that conditional forwarding only stays sane if the domain boundaries are clean. Google is the most explicit: `corp.example.com` on-premises, `gcp.example.com` in cloud, a subdomain for each cloud provider, and a warning against using the same domain everywhere because that only works with a single authoritative system. The AWS examples follow the same pattern, and Azure's forwarding rulesets and sharded private DNS zones assume it. Infoblox frames the same idea as zone ownership and lifecycle policy - who is allowed to create what, and where.

The third point of agreement is that managed endpoints have replaced the pair of DNS VMs. All three clouds have productised what used to be two BIND or Windows DNS forwarders in an IaaS subnet: DNS Private Resolver in Azure, Route 53 Resolver endpoints in AWS, and Cloud DNS server policies and forwarding zones in Google Cloud. The shared pitch is no operating system to patch and high availability built in. Infoblox is the deliberate counterpoint, because NIOS-X as a service or as an appliance is the data plane, and their argument is that the per-cloud managed services are exactly what fragments your DNS estate into three consoles with three policy models.

## Internet egress is where they diverge

None of the forwarding diagrams answer the questions that actually hurt in hybrid cloud DNS: how each environment egresses DNS traffic to the internet, whether you can apply protective DNS consistently, and whether the egress firewalls see the DNS queries they need for FQDN filtering. My ideal is easy to state: DNS queries should egress through the same firewall as the traffic they resolve, so the firewall can do FQDN filtering without guessing. Only one of the four reference architectures treats that as a design requirement.

### Azure puts the firewall in the DNS path

The Azure architecture is built around this. Workload VNets use Azure Firewall's private IP as their custom DNS server, and the firewall acts as a DNS proxy that forwards to the Private Resolver inbound endpoint. The payoff is that FQDN network rules work reliably: the firewall resolves names using the same resolver and cache as the clients, so when it translates an FQDN rule into IP addresses for enforcement, client and firewall agree on the answer. DNS queries and the resulting traffic egress through the same box, you get DNS logging at the firewall for free, and you don't need TLS inspection for FQDN based control.

### AWS filters at the resolver, not the firewall

Every VPC resolves at the VPC+2 address and those queries never traverse your inspection path, so you can't naturally hairpin them through a central firewall. AWS splits the problem instead. Route 53 Resolver DNS Firewall applies domain allow and deny lists at the resolver itself, and Route 53 Profiles let you push one DNS Firewall policy to hundreds of VPCs across accounts. On the data path, AWS Network Firewall does FQDN filtering using the TLS SNI or HTTP host header rather than DNS answers. The two are decoupled by design: DNS policy is distributed configuration, traffic policy is inline inspection. You can force the DNS path through central infrastructure with DHCP option sets pointing at self-managed resolvers, but the reference architecture doesn't go there.

### Google Cloud won't let you in the path at all

The metadata server resolver at `169.254.169.254` is baked into the VPC, and outbound forwarded queries source from Google's `35.199.192.0/19` range, so your firewall never sees them. The best practices guidance concedes the point: use an alternative name server policy only if all DNS traffic needs to be monitored or filtered on-premises and Cloud DNS logging can't meet your requirements, because forcing all queries to your own servers breaks Compute Engine internal DNS. The native answer is Cloud DNS logging for visibility plus DNS Armor, the Infoblox powered protective DNS at the resolver, which detects but doesn't yet block - I covered it in [the recent post on Infoblox threat detection](same-threat-intelligence-different-plumbing-infoblox-google-cloud-aws.md). FQDN filtering at the egress firewall on Google Cloud is SNI based or it's nothing.

### Infoblox makes DNS the enforcement point

The Infoblox architecture sidesteps the question rather than answering it. If protective DNS blocks malicious destinations at the first hop then the firewall never sees the session, and they claim up to a 60x reduction in malicious traffic reaching next generation firewalls. The quiet implication is that firewall based FQDN filtering is a diminishing asset anyway - encrypted ClientHello will eventually do to SNI inspection what DNS over HTTPS threatens to do to passive DNS visibility - so the resolver, which you control, is the more durable control point. Where Infoblox can't own the resolver it follows the native path instead, with DNS Armor in Google Cloud and managed rule groups for AWS Network Firewall. What the firewall loses in visibility it gets back as enrichment: query logs, DHCP lease and ownership context fed to the SIEM so firewall events are attributable to a device and an owner.

The uncomfortable summary is that only Azure delivers DNS egress through the same firewall as the traffic. AWS and Google Cloud architecturally prevent it and compensate with resolver level filtering, and Infoblox argues the premise was wrong all along - the resolver was always the better control point.

## One platform across all of it

So let's park the idea of having a meshed or spoke topology of different DNS providers for now and focus on using a single platform, Infoblox. This brings a number of benefits but also brings some constraints which we can look at in detail.

Infoblox comes in two flavours, their cloud managed and their on prem managed deployments. The key difference here is how the database of records is replicated and maintained across different hardware devices. This is the special sauce for DNS products because the consistency and reliability of authoritative DNS zones is pretty much the foundation of a stable DNS infrastructure. The standards based DNS method for keeping records in sync is called DNS zone transfer (AXFR/IXFR) and is a single primary, multiple secondary, model. Infoblox, however, uses a distributed database approach which allows for multiple active nodes that can all accept updates, providing higher availability and faster propagation of changes across the network.

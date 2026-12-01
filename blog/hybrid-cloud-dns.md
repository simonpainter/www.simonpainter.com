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

A little while ago I was looking for a good reference architecture for hybrid cloud DNS. It seems that there is a good one from [Microsoft Azure](https://learn.microsoft.com/en-us/azure/architecture/hybrid/hybrid-dns-infra), a good one from [AWS](https://docs.aws.amazon.com/prescriptive-guidance/latest/patterns/set-up-dns-resolution-for-hybrid-networks-in-a-multi-account-aws-environment.html), and also a pretty good one for [Google Cloud](https://docs.cloud.google.com/dns/docs/best-practices). What I couldn't find though was a comprehensive reference architecture that covers hybrid cloud DNS across multiple cloud providers. This is an area where [Infoblox can add significant value](https://insights.infoblox.com/resources-reference-architectures/infoblox-reference-architecture-infoblox-in-the-enterprise-architecture) as a unifying solution for DNS management across on-premises and multiple cloud environments.

## Four documents with four different agendas

Each of the four reference architecture documents is a different kind of document, and it shows. The Azure architecture is a connectivity subscription design: DNS Private Resolver sits in a shared services VNet, forwarding rulesets point at on-premises, and Azure Firewall sits in the resolution path as a DNS proxy. The resolution path runs from the workload through the firewall to the Private Resolver, which answers from Azure DNS, forwards on-premises zones back over the private connection, and recurses to the internet for everything else.

```mermaid
flowchart LR

accTitle: Azure hybrid DNS resolution path
accDescr: A host sends DNS queries to Azure Firewall, which proxies them to the Azure DNS inbound resolver. Azure DNS answers its own zones, forwards on-premises zones through the outbound resolver to on-premises DNS, and sends everything else to a recursive internet resolver.
host[Host] --> azurefirewall[Azure Firewall]
azurefirewall --> azureDNSIR[Azure DNS Inbound Resolver]
azureDNSIR --> azureDNS[Azure DNS]
azureDNS -->|Forwarding Rules| azureDNSOR(Azure DNS Outbound Resolver)
azureDNSOR  --> onPremDNS[On-Prem DNS]
azureDNS --> recursive[Recursive Internet Resolver]
```

The AWS pattern is a multi-account plumbing exercise, with Route 53 Resolver inbound and outbound endpoints in a Shared Services VPC and the rules and private hosted zones shared out through AWS RAM or bundled into Route 53 Profiles.

The Google Cloud guidance is the most direct about the overall model: use two authoritative DNS systems, conditional forwarding both ways, and a single designated VPC for outbound forwarding. The Infoblox document is a positioning piece more than a design. It argues for DDI - DNS, DHCP and IP address management - as a governed control plane over whatever data planes you keep, whether that's Active Directory DNS, the cloud native services or their own NIOS appliances.

## Hub and spoke or full mesh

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

Full mesh is an administrative overhead and can be difficult to maintain, but it turns out the choice isn't really yours to make. All three hyperscaler architectures converge on the same shape: one shared network holds the resolution endpoints and everything else points at it. Azure puts DNS Private Resolver in a shared services VNet, AWS puts both Resolver endpoints in a Shared Services VPC, and Google goes further and requires a single designated VPC for outbound forwarding, because responses from on-premises can only route back to the VPC the query came from. Every other VPC reaches on-premises through DNS peering with the designated one.

## Where they all agree

Nobody suggests a single source of DNS truth. Google says it outright - use a hybrid approach with two authoritative DNS systems - while Azure assumes on-premises DNS stays authoritative for on-premises zones with rulesets forwarding each way, and AWS mirrors that with Resolver rules out and inbound endpoints in. Infoblox is the only one that separates the question: keep multiple data planes, with Active Directory DNS serving AD zones and cloud DNS serving cloud zones, but put one control plane over the lot so zone ownership, IP address management and policy live in one place. The hyperscaler documents solve the forwarding; Infoblox is solving the governance of what's being forwarded.

They also agree that conditional forwarding only stays sane if the domain boundaries are clean. Google is the most explicit: `corp.example.com` on-premises, `gcp.example.com` in cloud, a subdomain for each cloud provider, and a warning against using the same domain everywhere because that only works with a single authoritative system. The AWS examples follow the same pattern, and Azure's forwarding rulesets and sharded private DNS zones assume it. Infoblox frames the same idea as zone ownership and lifecycle policy - who is allowed to create what, and where.

The third point of agreement is that managed endpoints have replaced the pair of DNS VMs. All three clouds have productised what used to be two BIND or Windows DNS forwarders in an IaaS subnet: DNS Private Resolver in Azure, Route 53 Resolver endpoints in AWS, and Cloud DNS server policies and forwarding zones in Google Cloud. The shared pitch is no operating system to patch and high availability built in. Infoblox is the deliberate counterpoint, because NIOS-X as a service or as an appliance is the data plane, and their argument is that the per-cloud managed services are exactly what fragments your DNS estate into three consoles with three policy models.

## Internet egress is where they diverge

None of the forwarding diagrams answer the questions that actually hurt in hybrid cloud DNS: how each environment egresses DNS traffic to the internet, whether you can apply protective DNS consistently, and whether the egress firewalls see the DNS queries they need for FQDN filtering. My ideal is easy to state: DNS queries should egress through the same firewall as the traffic they resolve, so the firewall can do FQDN filtering without guessing. Only one of the four reference architectures treats that as a design requirement.

### Azure puts the firewall in the DNS path

The Azure architecture is built around this. Workload VNets use Azure Firewall's private IP as their custom DNS server, and the firewall acts as a DNS proxy that forwards to the Private Resolver inbound endpoint. The payoff is that FQDN network rules work reliably: the firewall resolves names using the same resolver and cache as the clients, so when it translates an FQDN rule into IP addresses for enforcement, client and firewall agree on the answer. DNS queries and the resulting traffic egress through the same box, you get DNS logging at the firewall for free, and you don't need TLS inspection or to trust SNI inspection for FQDN based control.

### AWS filters at the resolver, not the firewall

Every VPC resolves at the VPC+2 address and those queries never traverse your inspection path, so you can't naturally hairpin them through a central firewall. AWS splits the problem instead. Route 53 Resolver DNS Firewall applies domain allow and deny lists at the resolver itself, and Route 53 Profiles let you push one DNS Firewall policy to hundreds of VPCs across accounts. On the data path, AWS Network Firewall does FQDN filtering using the TLS SNI or HTTP host header rather than DNS answers. The two are decoupled by design: DNS policy is distributed configuration, traffic policy is inline inspection. You can force the DNS path through central infrastructure with DHCP option sets pointing at self-managed resolvers, but the reference architecture doesn't go there.

### Google Cloud won't let you in the path at all

The metadata server resolver at `169.254.169.254` is baked into the VPC, and outbound forwarded queries source from Google's `35.199.192.0/19` range, so your firewall never sees them. The best practices guidance concedes the point: use an alternative name server policy only if all DNS traffic needs to be monitored or filtered on-premises and Cloud DNS logging can't meet your requirements, because forcing all queries to your own servers breaks Compute Engine internal DNS. The native answer is Cloud DNS logging for visibility plus DNS Armor, the Infoblox powered protective DNS at the resolver, which detects but doesn't yet block - I covered it in [the recent post on Infoblox threat detection](same-threat-intelligence-different-plumbing-infoblox-google-cloud-aws.md). FQDN filtering at the egress firewall on Google Cloud is SNI based or it's nothing.

### Infoblox makes DNS the enforcement point

The Infoblox architecture sidesteps the question rather than answering it. If protective DNS blocks malicious destinations at the first hop then the firewall never sees the session, and they claim up to a 60x reduction in malicious traffic reaching next generation firewalls. The quiet implication is that firewall based FQDN filtering is a diminishing asset anyway - encrypted ClientHello will eventually do to SNI inspection what DNS over HTTPS threatens to do to passive DNS visibility - so the resolver, which you control, is the more durable control point. Where Infoblox can't own the resolver it follows the native path instead, with DNS Armor in Google Cloud and managed rule groups for AWS Network Firewall. What the firewall loses in visibility it gets back as enrichment: query logs, DHCP lease and ownership context fed to the SIEM so firewall events are attributable to a device and an owner.

The uncomfortable summary is that only Azure delivers DNS egress through the same firewall as the traffic. AWS and Google Cloud architecturally prevent it and compensate with resolver level filtering, and Infoblox argues the premise was wrong all along - the resolver was always the better control point - which is something I would expect them to say as they make DNS servers and not firewalls.

The cloud providers all assume in their reference designs that you're using their own firewall constructs. This is fine in a single cloud purist environment, but in practice most organisations operate with an NVA from a specialist firewall vendor like Palo Alto Networks, Fortinet, or Check Point, as this is likely managed by the same firewall team who handle the on-premises estate and have expertise and tooling for that vendor already. The corporate dream of a 'single pane of glass' for firewall management is why I have seen plenty of Palos and Fortis in cloud hubs that could have had a native cloud firewall instead.

> FQDN filtering keeps coming up here - it was one of my [first blog posts](fqdn-filtering.md) when I moved to this site.

## One platform across all of it

So let's park the idea of having a meshed or spoke topology of different DNS providers for now and focus on using a single platform, Infoblox. This brings a number of benefits but also brings some constraints which we can look at in detail.

Infoblox comes in two flavours: NIOS, the on-premises managed grid, and Universal DDI, the cloud managed platform. The difference that matters is where the database of records lives and how it reaches the servers answering queries. This is the special sauce for DNS products, because the consistency and reliability of authoritative zones is pretty much the foundation of a stable DNS infrastructure, and the standards based way of keeping records in sync - zone transfer (AXFR/IXFR) - is a single primary, multiple secondary model that everything else has to improve on.

> I've spent many meetings being told by Windows teams that DNS is integrated into AD, so they can't use a different DNS product for their AD integrated zones. What 'AD integrated' means is that DNS records are stored as directory objects and replicated by the same multimaster mechanism as everything else in AD. It's a storage and replication choice, not a dependency: domain controllers don't need to run DNS, they need a DNS service that hosts their zones and accepts secure dynamic updates, which Infoblox does with GSS-TSIG. DNS on every domain controller is a habit formed by the installation defaults, not by understanding how DNS fits into AD.

NIOS improves on zone transfer with the grid: a distributed database replicated across the members, so multiple active nodes can accept updates, changes propagate quickly and the service survives losing a node. Universal DDI takes a different approach. The database of record lives in the Infoblox SaaS Portal, NIOS-X nodes sync zones and policy down from it, and they carry on serving from local state if they lose contact with the cloud. That's the control plane and data plane split from their reference architecture made literal - govern in the cloud, deliver at the edge - and it's the distinction to understand before deciding which flavour sits behind the resolver design that follows.

## A universal resolver in front of everything

If the lesson from the four documents is that each provider wants to own resolution, the single platform answer is to take the first hop away from all of them. Every client - a VM in a spoke VNet, an EC2 instance, a user in a branch - points at the Infoblox grid as its resolver. The grid is authoritative for the corporate zones, and everything it doesn't own is handled by conditional forwarders: Azure zones to the Private Resolver inbound endpoint, AWS zones to the Route 53 inbound endpoints, Google zones to the Cloud DNS inbound forwarding addresses. The cloud native DNS services don't go away. They keep serving their own zones, which is what they're good at; they stop being the first hop.

The neat trick for the first hop is anycast. Advertise the same resolver IP from every node over BGP and clients reach the closest healthy one without any per-site DHCP gymnastics. I've [lab tested this in Azure with Route Server and NIOS](azure-route-server-nios.md), and the same principle applies on-premises with OSPF or BGP into the campus network. One resolver IP everywhere also makes firewall rules and DHCP scopes boring, which is exactly what you want them to be.

## Whether the firewall needs the DNS path depends on the firewall

I [dug into FQDN filtering implementations](fqdn-deep-dive.md) a while ago, and the answer to "does my firewall need to see DNS?" is vendor specific. Azure Firewall proxies DNS itself. Enforza filters on SNI alone and never looks at DNS. FortiGate sits in the middle: it supports SNI inspection, but its wildcard FQDN filtering at layer 3 works by sniffing DNS packets as they cross the data plane. If the DNS query to the internet doesn't traverse the same FortiGate as the traffic, wildcard rules have nothing to learn from. SNI has its own limits too - it only covers TLS, it's spoofable unless you do full inspection, and encrypted ClientHello is coming for it. So for vendors like Fortinet the requirement stands: DNS egress to the internet has to follow the same path as the traffic it resolves.

That's an awkward requirement for a central resolver, because the internet isn't in one place. A client in AWS should egress through the AWS firewall, a client in a branch through the regional breakout. If the grid forwarded every unresolved query to one central point, the firewall that carries the traffic wouldn't see the query that preceded it - and every client would get CDN answers for the wrong geography on top.

## DNS views do the heavy lifting

DNS views - answering the same question differently depending on who's asking - are what make a central platform workable. Infoblox matches clients to a view by source address, so the grid holds one policy set but gives location-appropriate answers.

The first problem views solve is the egress path. Put each cloud and branch range into its own view and point that view's default forwarder at the closest internet firewall: Azure clients' unresolved queries forward to the firewall in the Azure hub, AWS clients to the AWS one, branch clients to the regional breakout. The firewall sees the query and then the flow it resolved, wildcard FQDN filtering works, and the CDN answers are right for where the client actually egresses.

The second problem is Azure private endpoints. When a PaaS service gets a private endpoint, resolution of its public name detours through a privatelink zone linked to a VNet, so the same service name resolves to different addresses depending on which VNet you're standing in. It's entirely normal to have several private endpoints for the same service - production and development, or one hub per region - each meant to be used from its own corner of the network. A flat central resolver gives everyone the same answer and quietly sends traffic through the wrong endpoint. Views fix this the same way: match the client's source range and forward the service's public DNS zone, such as `blob.core.windows.net`, to the Private Resolver inbound endpoint in the right environment. Link the corresponding private zone, such as `privatelink.blob.core.windows.net`, to that resolver's VNet so it can resolve the full CNAME chain privately.

## The practical architecture

The Azure reference design orders the path as client, firewall, Azure DNS, internet. I think the practical version in an Infoblox world reorders it: client, Infoblox, then one of three paths. Corporate zones answer locally from the grid. Cloud zones forward to each cloud's inbound resolver endpoint. Everything else - the internet - forwards to the closest egress firewall for the client's view, subject to the DNS visibility and caching constraints above. This can also put protective DNS at the first hop, but only with the required security licences and enforcement policies enabled, such as NIOS DNS Firewall with Response Policy Zones (RPZ) or an appropriate Threat Defense deployment. That protection covers clients using the protected resolver path; pointing clients at an ordinary DNS grid isn't enough.

```mermaid
graph TD
  accTitle: Practical hybrid cloud DNS architecture with Infoblox as the universal resolver
  accDescr: Clients send all DNS queries to an anycast Infoblox grid. The grid answers corporate zones locally, forwards Azure, AWS and Google Cloud zones to each cloud's inbound resolver endpoint, and forwards all remaining internet queries to the closest internet egress firewall for the client's view, which resolves them out to the internet.
  client[Client] -->|Anycast resolver IP| grid[Infoblox grid]
  grid -->|Corporate zones| auth[Answered locally]
  grid -->|Azure zones and privatelink| azin[Azure Private Resolver inbound endpoint]
  grid -->|AWS zones| awsin[Route 53 inbound endpoint]
  grid -->|GCP zones| gcpin[Cloud DNS inbound forwarding]
  grid -->|Everything else, per view| fw[Closest internet egress firewall]
  fw --> internet[Internet]
```

The diagram shows the flavour: one anycast resolver IP in front of everything, authoritative zones served from the grid, conditional forwarders into each cloud, and per-view default forwarding so internet-bound DNS lands on the same firewall as the internet-bound traffic.

None of the four reference architectures describe this, and I have not found something similar when searching elsewhere. The pieces all exist - anycast, views, conditional forwarders, inbound endpoints in every cloud - but the document that joins them together doesn't. Consider this a first draft of it.

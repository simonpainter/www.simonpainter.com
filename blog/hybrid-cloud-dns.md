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

A little while ago I was looking for a good reference architecture for hybrid cloud DNS. It seems that there is a good one from [Microsoft Azure](https://learn.microsoft.com/en-us/azure/architecture/hybrid/hybrid-dns-infra), a good one from [AWS](https://docs.aws.amazon.com/prescriptive-guidance/latest/patterns/set-up-dns-resolution-for-hybrid-networks-in-a-multi-account-aws-environment.html), and also a pretty good one for [Google Cloud](https://cloud.google.com/dns/docs/hybrid). What I couldn't find though was a comprehensive reference architecture that covers hybrid cloud DNS across multiple cloud providers. This is an area where Infoblox could potentially provide significant value, given their expertise in DNS and hybrid cloud environments.

The challenge with hybrid cloud DNS is that each cloud provider has its own service and they're pretty sure theirs is the best. Neither Azure, AWS, nor GCP are going to provide a solution that seamlessly integrates with the others, outside of the accepted standards of DNS resolution. For many organisaions already operating on premise DNS (BIND, or more likely Active Directory integrated DNS) there is a strong incentive to keep the environments consistent within those environments and then use the DNS standards based forwarding to connect between them. This already creates a design choice between having a hub and spoke forwarding topology or a full mesh of forwarding.

```mermaid
graph TD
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

```mermaid
graph TD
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
  gcpDNS -->|DNS Forwarding| azureDNS
  gcpDNS -->|DNS Forwarding| awsDNS

```

Full mesh is an administrative overhead and can be difficult to maintain but none of these actually answer the real problems of hybrid cloud DNS which mainly revolve around how the different environmnets egress DNS traffi to the internet, if you can consistently use PDNS and if the egress firewalls get visibility of the DNS queries for FQDN filtering.


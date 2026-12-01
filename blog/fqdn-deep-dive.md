---
title: "FQDN Filtering"
authors: simonpainter
tags:
  - dns
  - firewall
  - azure
date: 2024-11-16
---

I went looking at FQDN filtering because the products all appear to offer the same feature. Once I compared [Azure Firewall](https://learn.microsoft.com/en-us/azure/firewall/overview), [FortiGate](https://www.fortinet.com/products/next-generation-firewall), and [Enforza](https://www.enforza.io/), I found that the rule syntax may look similar, but the mechanisms underneath it are not.
<!-- truncate -->

A fully qualified domain name (FQDN) is the complete DNS name of a host, such as `api.example.com`. The challenge for a firewall is that IP packets don't carry that name. The firewall has to learn the relationship between the name and an IP address, observe it in an application protocol, or inspect the TLS handshake.

Those choices matter because they put different limits on the traffic you can control.

## Layer 3 filtering depends on DNS

For a Layer 3 network rule, the firewall has to turn the name into one or more IP addresses before a packet can be matched. Azure Firewall does this through its DNS proxy. When I enable an FQDN rule, DNS proxy has to be enabled as well, so the firewall sees the queries and maintains its own FQDN-to-IP mapping.

Azure Firewall refreshes those mappings from DNS answers and updates them every 15 seconds. An address expires after 15 minutes if DNS stops returning it. The practical result is useful, but the firewall is still making an IP decision. If several names share an address, an IP-based rule can't always tell them apart.

FortiGate can use a DNS proxy in a similar way, but it also has a less intrusive option: DNS packet sniffing. It passively watches DNS traffic passing through the appliance and learns the name-to-address relationship without becoming the DNS proxy. That distinction is more than an implementation detail. It affects where DNS is sent, which flows FortiGate can observe, and how much the firewall changes the network path.

Enforza takes a different route. It concentrates on Layer 7 HTTP and HTTPS traffic rather than trying to make FQDNs native to every IP protocol. It avoids the DNS proxy requirement, but it also avoids a whole class of non-web traffic.

## TLS inspection is a separate decision

At Layer 7, the firewall may be able to use the Server Name Indication (SNI) in a TLS handshake. SNI tells the server which hostname the client wants before the encrypted application session starts, so the firewall can use it for a policy decision without decrypting the session.

Azure Firewall and FortiGate can both use this approach. Enforza makes it the basis of its filtering model, which suits cloud workloads that mostly talk to known HTTP or HTTPS endpoints.

SNI filtering is narrow. It can answer "is this client connecting to `api.example.com`?" It can't answer a question about the path, request body, or HTTP header because those details remain encrypted. If I need a rule for `/billing` rather than the whole host, the firewall has to terminate and re-encrypt TLS.

That full TLS inspection changes the architecture. A certificate authority must be managed, client trust stores have to contain the issuing certificate, and some traffic may be unsuitable or disallowed for inspection. Azure Firewall puts full TLS inspection in the Premium tier and does not apply it to every category of traffic. FortiGate offers broad inspection controls, but I still own the certificates, exceptions, and failure modes.

The operational question is therefore not "can the firewall decrypt it?" It is "do I have a good reason to take on that responsibility for this traffic?"

## Wildcards reveal how the feature works

Wildcard FQDN support looks like a small convenience, but the supported layer tells me a lot about the implementation.

FortiGate's DNS packet sniffing lets it associate a name with an IP address before applying a Layer 3 rule. That is why it can offer a rule such as `*.example.com` across protocols, provided it has seen the relevant DNS response. The match still depends on what the firewall has learned from DNS.

Azure Firewall supports wildcards in its application rules for HTTP, HTTPS, and MSSQL. The name is available in those application-aware decisions, but a wildcard is not a general-purpose Layer 3 match across every protocol.

Enforza also keeps wildcard support with HTTP and HTTPS. That is consistent with its narrower focus: it handles web egress without trying to become a universal DNS proxy or packet inspection platform.

The difference matters most when an application is not using web traffic. A product that filters `*.example.com` for HTTPS may not be able to apply the same policy to a custom TCP service on port 8444.

## The platforms make different trade-offs

| Platform | Main filtering model | Where the effort goes |
| --- | --- | --- |
| Azure Firewall | DNS proxy for network rules; SNI or full TLS inspection for application rules | Azure integration, prescribed architecture, and Premium features when decryption is needed |
| FortiGate | DNS proxy or packet sniffing; SNI or full TLS inspection | Policy design, certificates, deployment, and specialist firewall operations |
| Enforza | SNI-based HTTP and HTTPS filtering | Cloud workload integration, with a smaller scope for supported traffic |

Azure Firewall is the easiest of the three to fit into an Azure-native design when its boundaries match the workload. It scales and integrates with managed Azure services, but I have to work within its model. Wildcard support, inspection options, and the protocols available to each rule type are fixed parts of that model.

FortiGate offers the broadest set of controls. That includes Layer 3 wildcard behaviour, detailed policy options, and several ways to inspect traffic. The cost is complexity. I need the network design, firewall expertise, certificate plan, and operational process to use those controls safely.

Enforza is the smallest commitment when the requirement is web egress control. I don't take on TLS decryption or a DNS proxy, which keeps deployment and ongoing operations lighter. I do give up coverage for traffic that doesn't fit its HTTP and HTTPS model.

## The filter has to match the workload

Most of the system-to-system traffic I work with is already encrypted and talks to a known service name. In that case, SNI filtering can provide a useful boundary without decrypting every request. I get simpler certificate handling, lower operational overhead, and a policy that says what destination is allowed.

When user traffic needs URL controls or content inspection, the extra work may be justified. Then full TLS inspection becomes part of the security design, rather than a checkbox added to a firewall rule.

For me, the decision comes down to three questions:

1. Does the workload need filtering for web traffic, or for protocols at Layer 3?
2. Is the hostname enough, or do I need to inspect the URL and encrypted content?
3. Can the team operate the DNS, certificate, and firewall architecture behind the feature?

The feature name doesn't make two FQDN filters equivalent. The matching method does.

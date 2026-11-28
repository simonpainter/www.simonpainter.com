---
title: "Generally Available: Wildcard domains in Azure Firewall network rules"
authors: simonpainter
tags:
  - azure
  - firewall
  - dns
date: 2026-11-28
---

Azure Firewall now supports wildcard domain names in network rules, and Microsoft has announced the feature as generally available. That means you can match changing subdomains without listing each hostname in a separate rule.
<!-- truncate -->

I'd pay attention to the DNS setup before trying it. The firewall learns matching addresses from DNS responses, and Microsoft's documentation currently lists support in three regions.

## What changed

A fully qualified domain name (FQDN) is the complete name of a host, such as `host.contoso.com`. A wildcard FQDN such as `*.contoso.com` lets a network rule cover matching subdomains instead of naming each one.

Azure Firewall learns the IP addresses of those subdomains from DNS responses passing through its DNS proxy, then adds the addresses to the rule. Network rules can filter TCP and UDP traffic, including protocols such as SSH that don't fit an HTTP application rule.

## Who should care

This is useful for network and security teams managing outbound access to services that add or remove hostnames under a domain. A wildcard can reduce the list of names to maintain, but it also grants access to a broader set of destinations than an individual hostname would.

## How to use it

For example, suppose a workload in `10.0.2.0/24` needs SSH access on TCP port 22 to hosts under `*.contoso.com`. Replace the subnet and domain with your own values; the example isn't a recommendation to allow access to every service under a domain.

1. Enable DNS proxy in the firewall's DNS settings, or in the associated Firewall Policy if the firewall uses one. Check the upstream DNS server setting, then configure the workload virtual network to use the firewall's private IP address as its custom DNS server. Restart affected VMs so they pick up the change.
2. In the Azure portal, open the Firewall Policy and select **Network rules** under **Settings** > **Rules**, then **Add a rule collection**. Set a name, an available priority, the **Allow** action and a rule collection group.
3. Add a rule with source type **IP address**, source `10.0.2.0/24`, protocol **TCP**, destination port `22`, destination type **FQDN**, and destination `*.contoso.com`. Save the collection and wait for the policy update to finish.
4. Route the workload's traffic through the firewall. From a workload VM, resolve a matching hostname through the firewall and test the connection. Check the firewall logs and test a name that shouldn't match as well.

Microsoft's [DNS settings guide](https://learn.microsoft.com/en-us/azure/firewall/dns-settings) covers the proxy and VNet configuration. Its [portal tutorial](https://learn.microsoft.com/en-us/azure/firewall/tutorial-firewall-deploy-portal-policy) shows how to configure a network rule collection and route traffic through the firewall.

## Gotchas and limits

The [FQDN filtering guide](https://learn.microsoft.com/en-us/azure/firewall/fqdn-filtering-network-rules) currently lists wildcard network rules in West Central US, East Asia and UK South. Check the current regional guidance before planning a deployment elsewhere.

DNS proxy must be enabled, and client VMs need to send their DNS queries through the firewall. A first connection to a newly resolved subdomain can be briefly delayed while the firewall programs its address. Wildcards can appear anywhere in the domain name, but consecutive wildcards aren't supported; Microsoft recommends prefix or suffix patterns for better performance.

Network rules filter by IP address, not by inspecting the requested hostname in the connection. If another domain shares a learned IP address, the rule can't distinguish between them. For HTTP/S and MSSQL, Microsoft recommends application rules where possible because they can distinguish domains that share an IP address.

## Quick takeaway

I'd start with the narrowest domain pattern and source range that the workload needs, then check DNS and connection logs before relying on the rule. The [Azure Updates announcement](https://azure.microsoft.com/updates?id=582030) has the launch details.

---
title: "Public Preview: Shared capacity in Azure Virtual Network routing appliance"
authors: simonpainter
tags:
  - azure
  - networks
  - performance
date: 2026-12-05
---

Azure Virtual Network routing appliances can now share provisioned bandwidth across multiple appliances in the same region. The feature is in public preview, and it could help when separate virtual networks have traffic peaks at different times.
<!-- truncate -->

Instead of reserving a bandwidth tier for each appliance, you can have consumers draw from a shared pool. I'd look at this for networks where dedicated reservations leave capacity idle, but I'd still size the pool for traffic peaks that overlap.

## What shared capacity does

A routing appliance is an Azure-managed forwarding layer deployed in a virtual network. With shared capacity, one appliance acts as a **capacity provider** and other appliances reference it as consumers. Each consumer remains a separate routing appliance in its own virtual network.

The association shares capacity; it doesn't send consumer traffic through the provider or create routes and peerings. You'll still need to design and configure the traffic path.

Microsoft's [preview announcement](https://azure.microsoft.com/updates?id=582395) introduces the feature, and the [routing appliance overview](https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-routing-appliance-overview#routing-appliance-shared-capacity) explains the provider and consumer model.

## Who should care

If you manage several virtual networks in a region and their traffic peaks at different times, a shared pool may make better use of reserved capacity. For example, an analytics network that's busy overnight and a business application network that's busiest during the day might draw from the same pool.

That only helps if their combined demand fits. If both peak together, they compete for the same capacity rather than each having a dedicated reservation.

## Try it in the portal

For a small test, use two virtual networks in the same region and subscription, each with a subnet named `VirtualNetworkApplianceSubnet`. First check that your subscription and region support the preview, and register the `Microsoft.Network/AllowVirtualNetworkApplianceCapacityProvider` feature and the `Microsoft.Network` resource provider.

1. In the Azure portal, search for **Azure Virtual Network routing appliances** and create `provider-vna` in the first virtual network. Choose **Dedicated capacity** and **200 Gbps**.
2. Once that deployment succeeds, create `consumer-vna` in the second virtual network. Choose **Shared capacity pool (Preview)** and select `provider-vna` as the **Capacity Provider**.
3. Check that the consumer references the intended provider. Then configure the route tables, peerings and security rules for your topology, check effective routes and test connectivity and throughput.

The [Microsoft Learn deployment guide](https://learn.microsoft.com/en-us/azure/virtual-network/how-to-create-virtual-network-routing-appliance#configure-routing-appliance-shared-capacity) covers the prerequisites, portal steps, CLI and PowerShell alternatives, and verification. Creating the appliances alone doesn't prove that traffic can reach them.

## Gotchas and limits

The supported provider tier is 200 Gbps, shared across its consumers; adding consumers doesn't add bandwidth. Microsoft documents up to 31 consumers per provider, one provider per consumer and up to two providers per subscription per region. Providers and consumers must be in the same region. Check the applicable appliance quotas before deploying.

Shared capacity doesn't guarantee a particular throughput or an equal share for each consumer, and it doesn't expand automatically. Plan for simultaneous peaks and growth, then test under representative load. In CLI or PowerShell, a consumer uses bandwidth `0` to select shared capacity - that doesn't disable forwarding.

The standalone appliance is generally available, but this capacity model is still a preview. Confirm eligibility and regional support rather than assuming that a region which supports standalone appliances also supports the pool. When cleaning up a test, delete consumers before their provider.

## Quick takeaway

I'd test shared capacity where separate reservations spend time idle, but keep dedicated capacity in mind when an appliance needs its own reservation. Watch the appliance metrics in Azure Monitor and check the combined demand before relying on the pool.

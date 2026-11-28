---
title: "Public Preview: ECMP Nexthop"
authors: simonpainter
tags:
  - azure
  - networks
  - routing-protocols
date: 2026-11-28
---

A single network appliance can become a throughput bottleneck. Azure Virtual Network now has a public preview of equal-cost multipath (ECMP) routing, which lets one user-defined route send traffic across multiple appliances.
<!-- truncate -->

That gives network teams another way to increase aggregate throughput without directing every connection through one appliance. It doesn't, however, take care of appliance health or failover.

## One route, multiple next hops

ECMP distributes traffic across multiple paths of equal cost. In this preview, a user-defined route (UDR) uses the `VirtualApplianceEcmp` next hop type and a list of 2 to 16 next-hop IP addresses. These can point to network virtual appliances (NVAs) or Azure Virtual Network routing appliances.

Azure selects the route using its usual rules, including longest prefix match. Only after selecting the ECMP route does it distribute traffic among the listed next hops. A more specific route can still send traffic elsewhere.

## Who should care

I'd look at this for a hub-and-spoke network with several appliances forwarding traffic, or a data platform where one appliance limits aggregate throughput. It can reduce the need to put a single forwarding appliance in the path for a destination.

The feature is in public preview, so I'd test it outside production first. More next hops don't automatically make an inspection design highly available.

## Configure a route

Register `Microsoft.Network/AllowEcmpInRoute` in the subscription containing the route, then wait for the feature to show as **Registered**. Re-register the `Microsoft.Network` resource provider and wait for that to show as **Registered** too. The [Microsoft tutorial](https://learn.microsoft.com/en-us/azure/virtual-network/tutorial-create-route-table#configure-ecmp-routing-optional) includes the registration commands and required permissions.

Prepare both NVAs first: enable IP forwarding on each Azure network interface and in the appliance OS or software, allow the traffic in their policies, and check that each can reach the destination. Put them in a separate subnet from the source workloads to avoid routing loops.

With an ECMP-capable Azure CLI, the following example updates an existing route in the tutorial's route table to use two NVA addresses. Replace the resource names, prefix and IP addresses with your own. The route table must be associated with the source subnet; changing an existing route changes that subnet's traffic path.

```bash
az network route-table route create \
    --resource-group test-rg \
    --route-table-name route-table-public \
    --name to-private-subnet \
    --address-prefix 10.0.2.0/24 \
    --next-hop-type VirtualApplianceEcmp \
    --next-hop "next-hop-ip-addresses=[10.0.3.4,10.0.3.5]"
```

Check the source NIC's effective routes, then make multiple independent connections and inspect forwarding counters on both NVAs. A successful deployment confirms that the route was provisioned, not that both appliances are healthy or forwarding traffic.

## The limits matter

ECMP doesn't provide appliance-level load balancing or failover. Plan health checks and recovery for your design rather than assuming Azure will remove a failed appliance from the route.

It also doesn't synchronise session state or guarantee that return traffic follows the same appliance. Check the return-path and state requirements with your appliance vendor, especially for stateful firewalls. Changing the next-hop list can affect active connections, so prepare new appliances and validate the change.

For a default route (`0.0.0.0/0`), read Microsoft's [default-route considerations](https://learn.microsoft.com/en-us/azure/virtual-network/virtual-networks-udr-overview#00000-address-prefix) before applying it.

## Quick takeaway

I'd start with two appliances in a test network, check traffic in both directions, and test the failure and recovery plan before relying on ECMP for an inspection path.

## Links

- [Microsoft announcement: Public Preview: ECMP Nexthop](https://azure.microsoft.com/updates?id=582326)
- [Azure virtual network traffic routing: ECMP for user-defined routes](https://learn.microsoft.com/en-us/azure/virtual-network/virtual-networks-udr-overview#equal-cost-multipath-routing-for-user-defined-routes-public-preview)
- [Tutorial: configure ECMP routing](https://learn.microsoft.com/en-us/azure/virtual-network/tutorial-create-route-table#configure-ecmp-routing-optional)

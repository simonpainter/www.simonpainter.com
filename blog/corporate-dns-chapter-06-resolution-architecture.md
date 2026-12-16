---
title: "Corporate DNS, chapter 6: Resolution architecture"
authors: simonpainter
tags:
  - dns
  - anycast
  - educational
date: 2026-12-27
---

I doubt anyone gets into networking because they dream of conditional forwarders. They still explain an awkward number of the DNS incidents I have dealt with, especially when a name resolves in one place but not another.
<!-- truncate -->

This is the sixth Christmas excerpt from [*Corporate DNS, a truncated response*](./corporate-dns-book.md). It covers forwarding, conditional forwarding and the resolver design that connects a client to the right namespace.

## Forwarding explains the strange failures

The chapter starts with the bit I wish more network teams kept in view:

> When a name resolves in London and not in Leeds, on the VPN and not off it, from a laptop but not from a domain controller, the reason is nearly always in here somewhere.

The core distinction is between delegation and forwarding. Delegation comes from the DNS data and says, "try over there". Forwarding comes from a server's configuration and says, "I'll ask for you".

I describe the trade-off like this:

> That last pair of rows is the whole chapter in miniature. Delegation is self-maintaining but assumes reachability. Forwarding assumes nothing about reachability but maintains nothing.

Reachability is the catch inside a company. An internet resolver can usually reach the name server in a referral. Inside a firewalled estate with SD-WAN sites, cloud networks and partner links, that assumption falls apart.

That is why conditional forwarding is one of the most common tools in corporate DNS. It also has a few surprises. Microsoft's documentation does the arithmetic: with the default settings, a Windows DNS server only tries **two** conditional forwarders for a zone.

List five and the last three are decoration.

## Five resolvers did not save my outage

The part of this chapter that comes most directly from experience is about how many resolvers a client can actually use. A client normally receives two addresses, and I had treated that as enough redundancy.

I learnt otherwise:

> We had five resolvers in the business. That felt like plenty. Then a patching window took two of them down at the same time, and a large part of the server estate stopped resolving names. The other three resolvers were up, healthy and answering anyone who asked. Nobody asked them.

The chapter follows what Windows, Linux, macOS and Azure do with a list of resolvers. The order of that list is a schedule, not a guarantee. Some clients ignore anything after the third entry.

Azure has an extra trap because one setting determines the first two resolvers for every VM in a virtual network:

> That makes Azure a very efficient way to reproduce my outage.

## Anycast removed the client's choice

In the end, I stopped relying on client failover and put the resolvers behind anycast. If you have worked in some of the same places I have, the addresses may look familiar:

> There's a trail of organisations behind me whose resolvers live at `10.0.0.53` and `10.0.1.53`. I'll leave you to work out why I picked the last octet.

Classic DNS suits anycast well:

> A query is one UDP packet and the answer is another. There's no connection, no handshake and no state to keep on either side. That makes the things that keep anycast designers awake at night irrelevant.

There is a catch. More DNS traffic now uses TCP and encrypted transports, so that simple model is becoming less complete every year.

The chapter covers what an anycast resolver service needs to get right. The important point is to withdraw the route when DNS stops answering, not when a box loses a network link.

## One character can bypass the search list

The client side has its own details: search lists, `ndots` and the Windows Name Resolution Policy Table. It also includes what Kubernetes does to external lookups from pods.

My favourite troubleshooting shortcut remains a trailing dot:

> Writing the name with a trailing dot, `api.example.com.`, skips the search list entirely, as Chapter 1 said. It's the single most useful character in DNS troubleshooting.

## What the full chapter covers

The full chapter also gets into root hints and default forwarders, including the silent fallback that can bypass filtering. It compares stub zones with secondary zones, follows forwarding chains and loops, explains how timeouts stack, and looks at resolver placement, DNS egress and failover on each operating system.

It finishes with a nine-question checklist for testing the design rather than trusting the diagram.

Next comes Chapter 7, the first of two chapters on Active Directory, including the myth that AD needs Microsoft DNS.

How many resolvers can your clients really use, and who decided their order? [Share your experience on LinkedIn](https://lnkd.in/p/e2YwDQ8s).

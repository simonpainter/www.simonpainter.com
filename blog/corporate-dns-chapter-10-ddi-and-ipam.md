---
title: "Corporate DNS, chapter 10: DDI and IPAM"
authors: simonpainter
tags:
  - dns
  - dhcp
  - educational
date: 2026-12-31
---

Chapter 10 of *Corporate DNS, a truncated response* is about DDI: DNS, DHCP and IP address management, and the platforms that try to treat them as one thing. It's also the last of my Christmas excerpts, so it ends with a look at what's in the rest of the book.
<!-- truncate -->

[Chapter 9](./corporate-dns-chapter-09-dhcp-and-dynamic-dns.md) ended with four questions that every dynamic DNS deployment has to answer. Chapter 10 picks up from there.

## The spreadsheet

The chapter opens with an honest look at how most organisations I've worked with answered those four questions:

> In most organisations I have worked with, the honest answer to all four was "it depends which site you are at". The DNS team ran DNS. The server team, or the Windows team, ran DHCP on whichever servers happened to be lying around. The network team kept the address plan in a spreadsheet called something like `IP_Allocations_FINAL_v3.xlsx`, and nobody was entirely sure which copy was current.

I suspect that sounds familiar to a lot of people.

## Three views of one fact

The case for DDI comes down to one idea:

> The letters stand for **DNS, DHCP and IPAM** (IP address management), and the idea behind them is simple: these are not three services, they are three views of one fact.

Every one of the dynamic DNS requirements from chapter 9 sits on a seam between two systems run by two teams, and a DDI platform's main job is to remove those seams. The chapter is just as clear about the cost:

> The cost, which vendors are less keen to put on slides, is that you have concentrated three critical services into one platform. When it is healthy, life is good. When the control plane has a bad day, DNS and DHCP have it together.

## Replace or overlay

There's a short tour of the market, with the caveat that product names in this space change faster than the technology underneath. More useful than the vendor list, I think, is knowing which of two styles you're buying. A replace-style platform runs DNS and DHCP itself. An overlay-style product manages the servers you already have. Which one fits often depends on whether Active Directory insists on keeping its own DNS, and on whether cloud DNS services are in the mix.

## The grid

The chapter uses Infoblox's grid as the worked example of how replace-style platforms are built, because it's the one I know best. Authority lives in a database rather than on a server, members keep serving if they lose the master, and if the grid master is down nobody can change anything. There's a bit of opinion on putting DDI members at the edge of the network, too:

> A retailer I know has a large number of DDI boxes across its store estate while even the most basic application functions are somewhere in Azure's UKSouth region. A failure of the WAN isn't going to be made better by the fact that everything still has an IP address.

## Which system is right?

The question that causes the most arguments in DDI projects is which system is the source of truth. The DDI vendor will tell you it's their IPAM. The network automation team will tell you it's NetBox:

> Both are reasonable. They cannot both be in charge of the same prefix.

The chapter's way through this is to separate intent, meaning what should exist, from operational truth, meaning what does exist. Then you decide which tool owns each one, write that decision down, and reconcile the two regularly. That's also where the dead-scope trick from chapter 9 comes back.

It closes on what I think the real promise of DDI is:

> That is the real promise of DDI. Not a nicer GUI, although they are usually nicer than the Windows consoles. It is the difference between DNS, DHCP and addressing being three things that happen to touch, and being one discipline with one set of rules.

## What's in the rest of the book

That's the last of the ten excerpts. If you've followed them all, thank you, and happy new year for tomorrow.

The book carries on past chapter 10. Part II finishes with DNS-based global server load balancing, before the book moves into the cloud: how cloud DNS is different, AWS Route 53 for private networks, Azure DNS private zones and Private Resolver, and the hybrid resolution patterns that join them back to on-premises. After that comes security and privacy, with protecting internal DNS, two chapters on DNSSEC, and two on how DNS transport grew up and what encrypted DNS means for the corporate resolver. The last part looks at DNS beyond name-to-address mapping.

I'm still writing, so this is a good time to tell me what you'd want from those chapters. What's the corporate DNS problem you wish a book had answered? [Add your feedback on LinkedIn](https://lnkd.in/p/e2YwDQ8s).

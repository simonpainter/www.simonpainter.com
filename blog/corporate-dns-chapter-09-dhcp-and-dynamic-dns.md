---
title: "Corporate DNS, chapter 9: DHCP and dynamic DNS"
authors: simonpainter
tags:
  - dns
  - dhcp
  - educational
date: 2026-12-24
---

Chapter 9 of *Corporate DNS, a truncated response* starts with a question that sounds simple: where does the A record for a laptop come from? Ask a room of network engineers and you'll get three different answers.

<!-- truncate -->

This is the ninth of my Christmas excerpts. [Chapter 8](./corporate-dns-chapter-08-active-directory-forests-replication.md) finished the two Active Directory chapters. Chapter 9 covers how DHCP leases turn into DNS records, who owns those records, and how they get cleaned up again.

## Three answers

Here's the opening:

> Ask a room of network engineers where the A record for a laptop comes from and you will get three answers. Some will say "DHCP puts it there". Some will say "the laptop registers itself". A smaller, more tired group will say "it depends, and that's the problem". The third group is right, and this chapter is about why.

If you take one thing from the chapter, I'd like it to be this:

> If you remember one thing from this chapter, make it this: **DHCP never writes directly to the DNS database.** Something sends a perfectly ordinary DNS message, an UPDATE, to an authoritative server, and that server decides whether to accept it.

## An UPDATE is just a DNS message

RFC 2136 added dynamic update in 1997, and what I like about it is how little it changed. There's no new protocol, port or transport, just a new opcode and the same four sections from chapter 2 given new names. The clever part is the prerequisite section:

> The prerequisite section is the clever bit. It turns an UPDATE into a compare-and-swap transaction: the sender specifies a DNS state it expects, and the server changes data only if that state is still true.

The chapter uses `nsupdate` to drive it by hand, which I think is the best way there is to learn dynamic DNS.

## Who sends it?

The DHCP side of the story is a negotiation. Option 81 lets the client and the DHCP server agree on who will update which record. That gives three models, and I'd guess your estate uses all of them at once without meaning to. The chapter goes through each one, plus the devices that never ask at all. Watch out for printers turning up in zones nobody expected.

## Whose name is it?

Writing a record is one problem. Knowing who it belongs to is another, and that matters as soon as two clients want the same name. The answer in the standards is the DHCID record, which I describe as the claim ticket left on the name. There's a subtlety people miss, though:

> Here is the subtle point that people miss: **DHCID is cooperative, not enforced.** The DNS server does not know what a DHCID means. It simply evaluates the prerequisites it is sent.

So you need two separate protections:

> - **Secure updates** stop *unauthorised* writers.
> - **DHCID** stops *authorised* writers from trampling on each other.

The chapter covers how updates are secured (source IP, TSIG and GSS-TSIG). It also covers Microsoft's DnsUpdateProxy group, which fixes one ownership problem by creating another.

## Cleaning up

Adding records is the easy half. Taking them away is where it goes wrong, because clients vanish without saying goodbye: laptops go to sleep in a bag, VMs get deleted, phones wander out of range. There are two broad ways to handle it, and on Windows the backstop has a catch:

> Scavenging is the backstop that makes the Windows model survivable, and it is off by default.

The chapter has advice on turning it on without deleting the records somebody created by hand. It also covers getting TTLs and lease times to agree, and where DDNS mostly stops working, which is IPv6.

## A trick for finding dead scopes

The chapter finishes with some DHCP hygiene, using a trick I came up with while planning a migration. Every scope carries option 3, the default router, and a router that no longer answers is a good sign the site has gone. A short script that pings every scope's router gives you a clean-up list. My reasons for bothering were partly technical and partly not:

> I am also fundamentally pretty lazy so everything I can turn off is something I don't have to migrate.

## What I've left out

I've skipped the UPDATE header and the four prerequisite RCODEs, the option 81 flags in detail, the Windows trap where clients keep assuming the server is doing their updates, dual-stack identity drift, how Windows, Kea, ISC DHCP, DDI platforms and branch firewalls each handle all of this, and a list of the things that go wrong. The chapter ends with four questions that every DDNS deployment needs to answer the same way everywhere, and this line:

> The hard part of DDNS is not writing the record, although you can make it hard if you are not careful. It is proving who may write it, and knowing when to take it away again.

Tomorrow is chapter 10, the last of these excerpts, on DDI and the platforms that try to turn those four answers into policy.

Who owns the forward record in your estate, and is it the same answer at every site? [Tell me on LinkedIn](https://lnkd.in/p/e2YwDQ8s).

---
title: "Corporate DNS, chapter 8: Active Directory forests and replication"
authors: simonpainter
tags:
  - dns
  - networks
  - educational
date: 2026-12-23
---

Chapter 8 of *Corporate DNS, a truncated response* is the second of two chapters on Active Directory. Chapter 7 dealt with the myth that AD needs Microsoft DNS. This one takes on the other habit: the assumption that the DNS service belongs on the domain controllers.

<!-- truncate -->

This is the eighth of my Christmas excerpts from the book. [Chapter 7](./corporate-dns-chapter-07-active-directory-dc-locator.md) covered the records AD publishes and how clients find a domain controller. Chapter 8 is about where those records are written, and what happens when every domain controller can write them.

## AD's namespace is DNS's namespace

The big idea Windows 2000 brought in was that the shape of the directory should match the shape of the DNS namespace. Domains, trees and forests each have a direct DNS consequence, and the one that collides with DNS in nearly every merger and acquisition project is the forest trust. A forest trust uses Kerberos, so it needs DNS to work in both directions. The chapter's advice on how to set that up is short, and it ends with this:

> And test resolution *from the domain controllers*, not from your laptop, because they're the ones that build the trust.

Unsurprisingly, there's a bit about `.local` and single-label domains as well.

## A zone that isn't a file

Chapter 4 ended with a list of problems with the classic DNS model, which has a single writable primary. Microsoft's answer was to stop storing the zone as a file at all, and keep it in the directory instead:

> That's what an **Active Directory-integrated zone** is. The DNS Server service on a domain controller doesn't read a zone file. It reads the zone from the directory, answers queries from an in-memory copy, and writes updates back to the directory through the local DC. Every DC that hosts the zone is a primary.

That solves a lot, and it also creates some surprises for network engineers. Where a zone sits in the directory decides which DCs get a copy, and that has nothing to do with anything you'd normally look at in a DNS server's configuration. You can even end up with two different zones that have the same name. I gave my verdict on that in the chapter:

> This sounds like a bug but it's Microsoft so it's a feature.

## How long is "a while"?

The chapter follows one record as it travels, from a laptop in Singapore registering its address to that change reaching London. Within a site it takes seconds. Between sites, it depends:

> So a record registered in Singapore might be visible in London in under a minute, or in three hours, depending on configuration nobody on the network team has ever been asked about.

It's the same trade DNS made in 1983, availability over consistency, but here the replication topology controls it, not anything in DNS. That leads to the most useful sentence in the chapter if you're on call:

> Nine times out of ten it's replication, not DNS.

There's also a lovely piece of trivia about how the directory stores DNS records, which turns out to explain a failure mode where two perfectly independent records can overwrite each other. I'll leave that one for the book.

## Islanding

One failure is specific enough to AD-integrated DNS that it has a name: islanding. That's when domain controllers point only at themselves for DNS, so they can't find a new partner's records, and so they can't replicate to learn them. The chapter goes through Microsoft's current guidance on how DCs should point at DNS. The principle behind it is what I'd want a network engineer to take away:

> What matters for the network engineer is the principle underneath: in a multi-master system that uses itself to find its own replication partners, a node that only asks itself can't discover what it hasn't been told.

## "DNS goes on the domain controllers"

Then comes the second habit. Active Directory doesn't need the DNS role on any domain controller. It needs DNS servers that hold its records and accept its updates. The chapter is fair about the good reasons for putting DNS on DCs anyway, and frank about the less good ones:

> **The less good reasons.** "That's how the last one was built." The build document was written in 2003.

It also covers what that choice costs when it's made by default rather than by design, including the fact that DNS then inherits the DC's security tier, whichever way round you look at it. It ends with three patterns that work, and the question that usually decides between them:

> The question that tends to decide it isn't technical. It's who gets paged when nobody can log on, and whether they have the access to fix it.

## What I've left out

I've skipped the global catalog and FSMO roles, DNS suffix routing across forest trusts, the four replication scopes and where each one lives in the directory, CNF conflicts (and what happens when a whole zone loses one), why every DC puts its own name in the SOA, how the NS RRset grows, zone transfer settings that don't replicate, and why scavenging should run on exactly one server.

Next is chapter 9, DHCP and dynamic DNS, and the deceptively simple question of where a laptop's A record actually comes from.

Who gets paged in your organisation when nobody can log on? [Let me know on LinkedIn](https://lnkd.in/p/e2YwDQ8s).

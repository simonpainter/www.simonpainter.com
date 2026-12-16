---
title: "Corporate DNS, chapter 4: Resolvers vs authoritative servers"
authors: simonpainter
tags:
  - dns
  - networks
  - educational
date: 2026-12-25
---

If I could make every engineer learn one thing about DNS, it would be the distinction at the heart of chapter 4 of *Corporate DNS, a truncated response*. There are servers that **know** answers, and there are servers that **find** answers.
<!-- truncate -->

Happy Christmas! This is the fourth of my excerpts from the book. [The book introduction](./corporate-dns-book.md) sets out why I am writing it; this chapter is about the two kinds of server that hand records out, and why corporate networks so often blur them together.

## Two jobs, one box

Here's how the chapter opens:

> There are servers that **know** answers, and there are servers that **find** answers. The first kind are authoritative servers. The second kind are resolvers. A great deal of DNS confusion, in tickets, in design documents and in vendor marketing, comes from treating them as one thing called "the DNS server".

Inside a company that blur is very easy to fall into, because the same server usually does both jobs. A domain controller is authoritative for its zones and resolves everything else. The cloud platform resolvers do the same behind a single address. The chapter goes through the vocabulary from the RFCs, then sets out what it costs to run both roles on one box. My favourite of those costs:

> **The security postures are opposite.** An authoritative server wants to answer anyone who asks about its zones and nothing else. A recursive resolver should answer only its own clients, but about anything.

There's also a section on `dig +trace`, which is one of my favourite tools on the internet and one of the least useful ones inside the firewall:

> Run it for an internal name and you'll usually watch it march confidently to the public internet's version of the answer, or to NXDOMAIN.

## The 1987 model: one primary, and an administrator with a text editor

Most of the chapter is about where authoritative data comes from. RFC 1034 describes primaries and secondaries, and if you read it with a corporate network in mind its assumptions stand out:

> Changes are made by **an administrator editing a file**. The phrase "when the inevitable changes are made" tells you how often the authors expected that to be: occasionally, and with a mild sigh.

In that model the secondaries are read-only. They answer questions, but they can't accept changes, and that leads to the line from that section I keep coming back to:

> That last point is the one to hold on to. In the original design, secondaries exist to scale *reads*. Nothing in 1987 scaled *writes*, because nobody thought writes needed scaling.

## The zone file, dissected

BIND gets a section of its own, because it shows the primary and secondary model more plainly than anything else. Part of that is a line-by-line walk through a zone file. If you learn to read one format in DNS, make it this one. It includes the mistake I'd guess every reader has made at least once:

> Write `mail.corp.example.com` without the trailing dot and you've created `mail.corp.example.com.corp.example.com.`, which loads perfectly happily and resolves to nothing anyone wanted.

## Then the data starts writing itself

Then the chapter points DHCP at the zone, and things start to creak. Once dynamic updates are switched on, the carefully commented zone file stops being the source of truth, and hand-editing it gets risky. If you've spent any time on the BIND users' mailing list, this will sound familiar:

> Anyone who's been on the BIND users' mailing list for a while has seen the post that starts "a colleague hand-edited a dynamic zone while I was away, and now it's SERVFAILing".

The bigger problem is that every write in the estate has to reach one primary. The chapter works through what that means: branch sites that can resolve during a WAN outage but can't register, failover that is a manual job at three in the morning, and this one, which catches out provisioning pipelines all the time:

> **You can't read your own writes.** A client registers with the primary, then immediately asks its local resolver, which gets its copy of the zone from a secondary, which hasn't finished its IXFR yet. The answer is NXDOMAIN, and now negative caching holds on to that "no" for up to the lower of the SOA record's TTL and its MINIMUM field.

I want to be fair to the original designers, though:

> None of this was a mistake in 1987. It was a sensible design for the problem as it stood: a zone changed by a person, served by a few servers, mostly on the internet. A corporate network with DDNS is a different problem.

## What I've left out

I've skipped the recursive and iterative query walkthrough, the glue you can see with `dig +norecurse`, the primary and secondary terminology table, the NOTIFY, IXFR and UPDATE additions from the mid-1990s, and the full BIND primary and secondary configuration. The chapter closes with a sketch of how the industry answered the single-writer problem: every server writable (Active Directory), one writer with a replicated database (DDI), or everything behind an API (the cloud). Each of those gets its own chapters later in the book.

Chapter 5 is next, on designing an internal namespace, and I'll post it once the turkey has gone down.

If you've got a dynamic zone war story of your own, [I'd love to hear it on LinkedIn](https://lnkd.in/p/e2YwDQ8s).

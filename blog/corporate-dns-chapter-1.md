---
title: "Corporate DNS, chapter 1: Where DNS came from"
authors: simonpainter
tags:
  - dns
  - networks
  - educational
date: 2026-12-22
---

The first chapter of *Corporate DNS, a truncated response* starts with a file that is probably sitting on the machine you are reading this on. It is older than DNS, DNS was built to replace it, and it still gets the first say on many name lookups inside an organisation.
<!-- truncate -->

I [announced the book last week](./corporate-dns-book.md) and promised to share excerpts over Christmas. This is the first: a taste of chapter 1, which covers where DNS came from and why that history still matters to anyone running DNS inside a company. It is not the whole chapter, just the bits I enjoyed writing most.

## The file that contradicts your DNS

I wanted the book to start somewhere familiar rather than with a protocol diagram, so chapter 1 opens with the hosts file:

> Every corporate network I have ever worked on has a file on nearly every machine that quietly contradicts the DNS. Most of the time it says almost nothing: a line for `localhost`, perhaps a commented-out example. Occasionally it says something important that somebody added in 2014 to get a migration over the line and then forgot.

If you have spent any time troubleshooting name resolution, you have probably met that file at the end of a long afternoon.

## One file named every host

In the early ARPANET, the entire naming system was a text file called `HOSTS.TXT`. The Network Information Center at SRI maintained it under Elizabeth "Jake" Feinler, and every site fetched a fresh copy over FTP. My favourite detail from the research is how you got it:

> The login details were printed in the RFC itself: user `GUEST`, password `ARPA`, account `1`. Security, as you can tell, was not the design priority. The file would be regenerated "weekly, or as the situation warrants".

It is easy to laugh at that, but it was a sensible design for a network of a few hundred hosts:

> A text file of a few hundred lines, pulled once a week, is a good database at that scale. Plenty of corporate networks today run a spreadsheet that is less well maintained.

There is also a bit of history I see muddled all the time, so I gave it its own bold sentence in the book:

> **DNS predates the World Wide Web, but it does not predate the internet.** TCP/IP was running before DNS existed, and for its first couple of years the internet resolved names from a file fetched over FTP.

## The sentence to hold on to

The hosts file broke down for the reasons you would expect: its size, the rate of change, and every machine holding a slightly different version of the truth. In 1983, Paul Mockapetris described the problem in [RFC 882](https://datatracker.ietf.org/doc/html/rfc882). I liked this sentence so much that I asked the reader to keep it in mind for the rest of the book:

> "The size of this table, and especially the frequency of updates to the table are near the limit of manageability. What is needed is a distributed database that performs the same function, and hence avoids the problems caused by a centralized database."

One design goal explains more about DNS's day-to-day behaviour than any other: availability over consistency.

> DNS was deliberately designed to give you *an* answer quickly, rather than *the latest* answer slowly. Every time you wait for a TTL to expire after a change, you are living with a decision made in 1983, and it was the right one.

That is useful to say out loud in a change review. It turns "why hasn't my change taken effect?" from a complaint into a design conversation.

## The hosts file that never left

The section I had most fun researching explains why the hosts file survived. On Unix, it was present in 4.2BSD, and `/etc/nsswitch.conf` still commonly puts it first. On Windows, the story is more tangled than the usual "the stack was ported from BSD" explanation, and the chapter spends some time untangling it. The Unix *way of doing things* crossed over, more than the Unix code itself.

The reason this matters to corporate engineers is:

> The hosts file is the first place I look when two machines disagree about a name. Depending on the configured lookup order, it is checked before DNS and is invisible to DNS. No DNS server log, no packet capture of port 53 and no DDI dashboard will show you that a laptop answered a query from a static file.

The chapter also finds room for `lmhosts`, which I describe as an archaeological layer if you still find one populated on a server.

## From the internet's DNS to your DNS

DNS was built for one shared namespace, where anyone was meant to be able to resolve any name. Corporate DNS came much later, with private addresses, split-horizon zones and invented top-level domains. Chapter 1 closes by setting up the tension the rest of the book works through:

> Inside a company, every one of them gets bent. We run private namespaces the internet cannot see. We split the same name into different answers depending on who is asking. We let DHCP servers and domain controllers write records on our behalf, and we bolt cloud providers' resolvers onto the side. And on every laptop, a forty-year-old text file format can still get the first say.

## What I have left out

There is more in the chapter than I have covered here: how a list became a delegated tree, why domains and zones are not the same thing, the single-packet request and response model, the original 512-byte limit and the TC bit that gives the book its title, and how `.local` caused years of trouble.

Next up is chapter 2, where I open up the DNS message and look at the bytes on the wire.

If you have a hosts file horror story, or something you think chapter 1 should cover, I would love to hear it. [Add your feedback on LinkedIn](https://lnkd.in/p/e2YwDQ8s).

---
title: "Corporate DNS, chapter 2: Inside the message"
authors: simonpainter
tags:
  - dns
  - educational
date: 2026-12-23
---

DNS tools are good at making packets look friendly. Take that decoding away, though, and you're left with a stream of bytes. Chapter 2 of *Corporate DNS, a truncated response* shows how to read them without a decoder.
<!-- truncate -->

This is the second of my Christmas excerpts from the book. The first chapter covered where DNS came from; this one explains what it says on the wire, using the message format that RFC 1035 defined in 1987. Everything since has been built on top of it.

## Why bother with the bytes?

A chapter on wire formats can sound like the part of the book you skip. I'd argue it's the opposite:

> That might sound like an academic exercise. It isn't. Almost every DNS fault I have chased eventually came down to one of these fields: a flag that wasn't set, a TTL that wasn't what anyone thought it was, or a response that was too big for something in the path to carry. Wireshark will decode all of it for you, but you can only judge whether what it shows you is wrong if you know what it should look like.

The chapter walks through the 12-byte header, the question, the way names are encoded and the resource record format, with packet diagrams that line up with the RFC. One detail about the overall layout surprises people:

> There are no section markers. Nothing on the wire says "the answer section starts here". The header carries four counts, one for each section, and the receiver walks through the message by parsing exactly that many entries of each kind. If a count is wrong, or a record's length field lies, everything after it is misread. That fragility is part of why DNS parsers have been such a rich source of security bugs.

## The flag that tells you who answered

Most of the useful information in a DNS header is packed into one 16-bit word of flags and codes. The one I lean on most inside a company is AA, the authoritative answer bit:

> In a corporate network, AA is one of the most useful bits in a capture. If you think a query is going straight to the domain controller that hosts the zone, but the response comes back without AA, something in between is answering: a forwarder, a cache, a security appliance doing DNS inspection, or a resolver you didn't know was in the path.

I cover opcodes too, including the two added after 1987 that corporate networks see all day. My favourite line from that section:

> When you see a burst of opcode 5 traffic hitting your domain controllers at 9am, that's thousands of laptops arriving at work.

## Three response codes that cause the most confusion

The RCODE is only four bits, but it causes more confusion in corporate networks than anything else in the header. The chapter picks out three traps. Here are two of them:

> **SERVFAIL means "I failed", not "it failed".** A resolver returns SERVFAIL when *it* could not get an answer: every forwarder timed out, an upstream server returned rubbish, or DNSSEC validation failed. The client never learns which. In a layered corporate resolver design, a single SERVFAIL can hide a failure three hops away.

> **REFUSED is policy, not breakage.** A server that sends REFUSED is working as designed and has decided not to talk to you. The source subnet may be wrong, the zone might not be hosted there, or recursion may be disabled for that client. It is often the quickest RCODE to fix and the slowest one to recognise.

The third trap, the difference between NXDOMAIN and an empty NOERROR, matters enough to return in chapter 3.

## There are no dots in a DNS packet

Names on the wire are a sequence of length-prefixed labels ending in a zero byte. That zero byte makes it easier to understand why a short name went wrong:

> That trailing zero byte is the trailing dot from chapter 1 made visible. Every name on the wire is fully qualified, always. The idea of a "short name" or a search suffix exists only in the stub resolver's head, before it builds the packet.

Then there's name compression, which is how DNS squeezed repeated names into its original 512-byte budget. If you've looked at a raw DNS response, you've probably seen the two bytes `c0 0c`. The chapter explains exactly what they mean. It also points out a coincidence that catches people out on internal networks:

> Change the address to anything in `192.168.0.0/16`, which plenty of internal networks use, and the RDATA starts with `c0` too, because 192 in hex is `c0`. Context is everything: a `c0` where a name is expected is a pointer, and a `c0` inside RDATA is data.

## What I've left out

There's more in the chapter than I've shown here: the full header diagram, all the flags, Kaminsky and the 16-bit ID, the classes nobody uses and the one that is still a handy diagnostic side door, the SOA's seven fields, the original 16 record types, and a query and response built by hand, byte by byte.

It ends by counting where the 512 bytes go. Tomorrow's chapter 3 moves from what records look like to what they mean, including the story of how SMTP and DNS caught up with each other.

If a DNS header field has cost you an afternoon, I'd love to hear about it. [Add your feedback on LinkedIn](https://lnkd.in/p/e2YwDQ8s).

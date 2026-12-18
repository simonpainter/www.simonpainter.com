---
title: "Corporate DNS, chapter 3: Record types"
authors: simonpainter
tags:
  - dns
  - educational
date: 2026-12-18
---

Chapter 3 of *Corporate DNS, a truncated response* is about what DNS records mean: the rules each one carries, why those rules exist, and where they bite you on an internal network. It also contains what I think is the best story in the book so far, and it's about email.
<!-- truncate -->

This is the third excerpt in my run-up to Christmas. Chapter 2 took the records apart byte by byte. Chapter 3 is the one you'll come back to when you're actually building a zone.

## Seven do all the work

The chapter starts with the sixteen record types defined in the 1987 RFCs, because almost everything that came later borrowed their ideas and their mistakes. Sorted by how often you'll actually touch them, the picture is lopsided:

> Seven types do almost all the work. Two survive in odd corners. Seven are effectively dead, and six of those seven are about mail, which tells you something about how hard the designers found mail.

The everyday seven get the most attention, with the internal traps for each. A records and multi-homed servers, NS records and lame delegations, the SOA serial you can't set back, CNAMEs and the Kerberos and TLS problems they cause, and reverse zones, which I describe as "the part of the namespace that's always half done".

## Why IPv6 didn't get a longer A record

One of my favourite facts about DNS is that an A record is fixed length. The chapter explains why that mattered so much when IPv6 came along:

> So when IPv6 needed somewhere to put a 128-bit address, making A records longer wasn't an option. There was no version number to bump and no way for a client to say "I understand long A records". A 16-byte A record sent to an old client would, at best, be rejected as corrupt and, at worst, be quietly cut down into a nonsense IPv4 address.

The answer was a new type, AAAA, and the chapter follows the slightly wobbly road from there, including a clever alternative that turned every address lookup into a chain of lookups that could fail part way.

## Negative caching

Every DNS engineer has had the conversation where a new record "isn't working yet" for some people and works fine for others. Usually, everyone blames the TTL on the record, but quite often it's the TTL on the *absence* of the record:

> Negative caching is the reason a brand-new record "takes a while to work" for some people and not others. If someone looked up `newapp.corp.example.com` five minutes before you created it, their resolver may go on saying it doesn't exist until the negative TTL runs out.

## The record that was invented because of SMTP

The longest section of the chapter is about MX, and it's longer than it needs to be because I enjoyed researching it so much. SMTP was standardised before DNS existed, DNS's first attempt at mail records didn't survive contact with caching, and MX was bolted on afterwards. The theme that comes out of it turns up again and again in the book:

> That's straightforward enough today. What's interesting is that MX wasn't in the first design of DNS at all, and that SMTP, the protocol it exists to serve, was standardised before DNS existed. The way the two caught up with each other is a nice example of something that comes up again and again in this book: the standard follows the software, sometimes by decades.

The story goes through Sendmail and BSD, then on to Microsoft coming at internet mail from the other direction with Exchange. Given my Exchange 5.5 days, that part was a nostalgia trip. It also explains a quirk that is still true today:

> The fallback meant MX could be introduced without breaking anything, and it means that nearly forty years later, every domain with an A record is still, technically, a mail domain unless it says otherwise.

There's a practical corporate point in there as well, about split-horizon zones:

> Most of the strange mail-routing tickets I've seen at the DNS layer came from an internal zone that shadowed a public one and forgot to include the MX.

## The junk drawer and the experiments

TXT gets its own section, under the heading "the junk drawer", which I think is fair. It started out as a place for descriptive text and became the place where everything without its own type ended up.

At the other end of the scale are the mailbox experiments, MB, MG, MR and MINFO, which were meant to turn DNS into a directory of people as well as hosts. It didn't happen, and the chapter ends that section with an open invitation that I'll repeat here:

> I've never seen one in production, and I'd be fascinated to hear from anyone who has.

## What I left out

The second half of the chapter moves on to the newer types that matter inside a corporate network: SRV, which Active Directory can't live without, DNAME and wildcards with their peculiar matching rules, CAA, and SVCB and HTTPS. The first half also has the glue records that are essential at your public edge and mostly exist by accident on the inside, and the full MX timeline from 1982 to 2025.

Christmas Day brings chapter 4, on the difference between servers that know answers and servers that find them.

If you've found an MB record in the wild, or you have a favourite CNAME horror story, [tell me on LinkedIn](https://lnkd.in/p/e2YwDQ8s).

---
title: "I'm writing a book about corporate DNS"
authors: simonpainter
tags:
  - dns
  - dhcp
  - personal
date: 2026-12-15
---

I'm writing *Corporate DNS, a truncated response*, a book about the DNS that lives inside an organisation. It is the DNS behind resolvers, Active Directory, cloud private zones, DDI platforms and firewalls - the part that keeps the business running but rarely gets the attention or ownership it deserves.
<!-- truncate -->

I'm sharing the idea now because I want it shaped by the people who deal with corporate DNS. If you have views on the scope, the gaps I should cover or the problems you wish a book like this had answered, please [add your feedback on LinkedIn](https://lnkd.in/p/e2YwDQ8s).

Over the Christmas break, I'll share excerpts here on the blog and on LinkedIn so you can see how the book is taking shape and comment on the ideas as they develop.

The idea came from a gap I kept noticing after I moved into networking. I had spent much of my early career working with Exchange 5.5 and Exchange 2000, which meant learning about MX, A and CNAME records alongside Active Directory and its integrated DNS. By the time I was working alongside network engineers, I had treated that knowledge as established and, frankly, basic.

> When I moved into the network space, slowly at first and then quite suddenly around 2008, I found that many of my peers in networking did not have the skills and experience in DNS that I had taken for granted as I had learned them over the preceding decade.

That gap wasn't because the technology was irrelevant. The opposite was true. DNS had become part of almost everything, but responsibility for it had slipped between teams and job descriptions.

## DNS belongs in the network conversation

I believe DNS and DHCP belong firmly in the network engineer's world. That view is not universal, and I understand why organisations sometimes put them with systems, messaging or security teams. All of those teams depend on them, too.

The problem is that the boundaries are rarely clean in practice. A resolver can work while an application fails. A firewall may need to resolve an FQDN before it can enforce a rule. A cloud private zone has to connect back to an on-premises namespace. Dynamic registration only makes sense when DHCP, DNS and Active Directory agree on who owns which record.

> It is in the top three things to be unjustly (and sometimes justly) blamed for an outage and in most organisations nothing works without it.

That is the practical case for writing the book. Corporate DNS is not a small collection of record types. It is an operating model that crosses on-premises infrastructure, Active Directory, cloud platforms, security controls and service discovery.

## Who the book is for

The book is for network engineers and DDI engineers who run DNS inside an organisation. That includes the resolvers users point at, the zones Active Directory depends on, private cloud zones and the forwarding that joins them together.

It assumes a working knowledge of IP addressing and routing. It does not assume that the reader has memorised the RFCs or learned DNS from a command line. Some chapters begin with the protocol foundations because the later design choices make more sense when the wire format and server roles are clear. Others start with the problem: designing a namespace, connecting a resolver to a cloud network, or untangling an Active Directory DNS issue.

> This book is written for network engineers and DDI engineers who look after DNS inside an organisation: the resolvers your users point at, the zones Active Directory depends on, the private zones in your cloud tenancies and the forwarding that ties them all together.

I want it to be useful at a design review and during an incident. Theory matters, but the point is to help someone make a decision, explain it to another team or work out why resolution is failing.

## Why "truncated" fits

The book is called *Corporate DNS, a truncated response*, named after the TC bit in a DNS response. A DNS answer carried over UDP was originally limited to 512 bytes. When the answer did not fit, the server returned what it could and set the truncated bit, telling the client to ask again over TCP if it wanted the rest.

That makes a good description of the book's scope:

> This book is a truncated response in the same spirit. It covers the inside: the corporate, private, split-horizon side of DNS. The public internet side is well served by other books, so I only go there when it matters to what happens behind your firewall.

This is not a general history of DNS, and it is not a guide to running an internet-facing registrar or a global public resolver. The book follows DNS behind the firewall and through the places where corporate namespaces meet cloud networks.

## What's inside

The book is organised into five parts. The first builds the foundations: where DNS came from, how messages are encoded, the record types that matter and the difference between resolvers and authoritative servers.

The second part covers corporate design. That includes namespace choices, resolver and forwarding architecture, Active Directory DNS, DHCP and dynamic DNS, DDI platforms, and DNS-based global traffic distribution.

The cloud and hybrid chapters then look at AWS and Azure private DNS, along with the resolution paths that connect on-premises networks to one or more cloud providers. Security and privacy get their own part, from protecting internal DNS to DNSSEC and encrypted DNS. The final section looks beyond name-to-address mapping, including service discovery, mail authentication, domain ownership and DNS as an API.

There are 22 chapters, but it is not meant to be read only from front to back. Start with the foundations if DNS is new territory. If you have a resolver design or a private-zone problem in front of you, go straight to the relevant chapter.

## The short answer

This started as a response to a simple idea: "tell me what you think a network engineer should know about DNS".

I can't claim to fit all of DNS into one book. That is the joke behind the title, and also the useful constraint. The plan is to give network engineers enough of the protocol, architecture and operational context to make better decisions about the DNS systems that their organisations depend on.

The DNS answer is truncated. The rest is still out there when we need it. If this is a book you could use, or there is something corporate DNS needs to explain better, please [comment with your feedback on LinkedIn](https://lnkd.in/p/e2YwDQ8s).

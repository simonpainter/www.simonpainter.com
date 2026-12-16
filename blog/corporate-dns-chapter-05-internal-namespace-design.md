---
title: "Corporate DNS, chapter 5: Internal namespace design"
authors: simonpainter
tags:
  - dns
  - educational
date: 2026-12-26
---

Chapter 5 of *Corporate DNS, a truncated response* is about the one DNS decision you almost never get to undo: the name of your internal namespace. It also has my favourite bit of namespace design I've come across, from a retailer, and a small puzzle about a single letter.

<!-- truncate -->

This is the fifth of my Christmas excerpts from the book. [Chapter 4](./corporate-dns-chapter-04-resolvers-vs-authoritative.md) covered resolvers and authoritative servers. Chapter 5 starts Part II, where the book moves from how DNS works to how you design it inside a company.

## The decision that sticks

Here's how the chapter opens:

> Most DNS decisions can be undone. A forwarder can be repointed on a Tuesday afternoon, a resolver can be replaced in a maintenance window, and even a DDI migration is a project with an end date. The name of your internal namespace isn't like that.

If you've inherited an estate, this next line may sound familiar:

> I've met organisations still living with a name chosen in an afternoon in 1999 by someone who left in 2001.

In most companies that afternoon was the day someone built the first Active Directory forest, and the chapter explains why AD turned a choice most people had never had to make into the most permanent decision in the estate. There were two common ways to get it wrong.

## Mistake one: the forest root is your public domain

If you own `example.com`, calling your forest `example.com` feels like the obvious thing to do. The chapter works through what follows from that one decision, and my favourite consequence is this one:

> When the domain is `example.com`, an internal user who types `example.com` into a browser gets a random domain controller, not your website. I've seen this "fixed" by turning off the registration, by putting a web server on the DCs to redirect (please don't), and most often by telling users to type `www`.

## Mistake two: a name that isn't yours

The other mistake was to make a name up, and `.local` is the famous one. I didn't want to just sneer at it, because the reasoning made sense at the time:

> If your domain is `EXAMPLE` and someone tells you it now needs a dot in it, the natural progression is `example.local`. It's the old name with the smallest possible addition. It doesn't touch anything public. It can't break the website. And it's obviously internal: anyone reading it knows it isn't on the internet.

The chapter then explains why private top-level domains have got more expensive to run every year since. Multicast DNS claimed `.local`, the new gTLD programme created the risk of name collisions, and public CAs stopped issuing certificates for internal names. My favourite example is `.dev`, which plenty of developers used for local test sites until Google won it and Chrome put the whole TLD on its HSTS preload list. Overnight, internal `.dev` web apps stopped loading in Chrome, even though nobody had changed anything in their DNS. The lesson, in one sentence:

> The general lesson is that an unregistered name is only private until somebody else registers it, and you don't get a vote.

## What about `.internal`?

In 2024 ICANN reserved `.internal` permanently for private use. That's good news, but it answers a narrower question than people sometimes hope. The chapter covers what it fixes and what it doesn't, starting with this:

> **It isn't unique.** Every organisation can use `corp.internal`. When two of them merge, they collide exactly as two `corp.local` forests do.

My recommendation, and Microsoft's, is a subdomain of a name you've registered. That's where the `corp.example.com` you'll see all through the book comes from.

## A retailer's trick

The section I most enjoyed writing is about a retailer I worked with. Every store had a number, and every store had its own subdomain named after it. Store 4444 was `s4444.example.com`. Each store's clients got their own store namespace as their first DNS search suffix, and every store ran the same local services under the same short names:

> The same software image and the same configuration file worked in every store without modification, and every till found its own store's server.

It's one of the neatest uses of the DNS search list I've seen, because it turns what is usually an accident of history into a deliberate part of the design. The chapter covers what you need to get right if you copy it.

It also answers a question you may already be asking: why `s4444` and not just `4444`? A leading digit has been legal in a host name since 1989, so why the `s`? The answer involves a forty-year-old RFC, and I'll leave that one for the book.

## What I've left out

I've skipped what the namespace has to do in the first place, how to organise the tree underneath it so it survives a reorganisation, giving cloud platforms their own subtrees, when split-horizon is the right answer (specific names, never whole zones by accident), reverse zones, host naming conventions and the closing checklist.

Next is chapter 6, which takes the namespace as given and looks at how queries find their way through it, including the outage that taught me how little a second resolver address is really worth.

What's the oldest internal namespace you're still living with? [Tell me on LinkedIn](https://lnkd.in/p/e2YwDQ8s).

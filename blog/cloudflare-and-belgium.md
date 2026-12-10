---
title: "Cloudflare is leaving Belgium, and here we go again"
authors: simonpainter
tags:
  - dns
  - opinion
  - security
date: 2026-12-10
---

Cloudflare says it will stop serving 1.1.1.1 in Belgium on 2 January 2027 rather than comply with an order to block domains associated with piracy. If that sounds familiar, it is because [Quad9 made the same choice in France last month](quad9-and-france.md) for much the same reason. I still think the courts are using the wrong part of the internet stack, and I still think the resolver operators are making a policy choice and calling it a technical inevitability.
<!-- truncate -->

## The Belgian order is bigger, but the argument is the same

The French-speaking Commercial Court of Brussels has ordered Cloudflare, Google and Cisco to block websites through their public DNS resolvers at the request of DAZN and The 12th Player. Non-compliance comes with a €100,000 fine for every day the order is ignored. Cloudflare has appealed, but says it now faces those penalties from January, so it will answer Belgian users' DNS requests with an error instead.

That's an extraordinary amount of money. It is also the point.

The order doesn't demand that Cloudflare take the allegedly infringing streams down. It demands that one public resolver stop telling Belgian users how to find the domains. Someone who wants the stream can change resolvers in a minute, use a tunnel or connect by IP address. Someone who wasn't looking for pirate football can lose access to ordinary parts of the internet because their router, sensor or corporate network still points at 1.1.1.1.

The court has aimed at a choke point that looks useful in a diagram. In practice, it isn't a choke point. DNS is a lookup service, not the content path. The hosting company, content delivery network and payment provider are still all involved in delivering the site. Blocking the lookup might add friction, but it doesn't remove the infringement.

## Cloudflare is right about the policy

I agree with Cloudflare on the central point: country-specific DNS blocking is a poor way to enforce copyright.

It blocks whole domains rather than individual files. It is easy to bypass. It is invisible to the user, because a refused DNS answer looks much like a broken network. It also builds machinery that can later be used by governments or claimants with much less sympathy than a sports broadcaster.

Driving established public resolvers out of a country also leaves users with fewer trustworthy options. The 1.1.1.1 service is used across Belgian home, government, education, healthcare, banking, transport, energy and EU networks, according to [Cloudflare's account of its own traffic data](https://blog.cloudflare.com/1111-withdrawal-from-belgium/). Cloudflare doesn't collect enough identity data to warn the individual users who depend on it. That privacy decision is a feature until a court order makes the inability to communicate with those users a problem.

The rightsholders are spending money on lawyers to create exactly this outcome. They haven't stopped the streams, and they have persuaded a major internet infrastructure provider to break its service for an entire country. If the aim was to protect rights, this looks like a very expensive way to achieve less.

## "No choice" is still a choice

Cloudflare says building a country-specific block into 1.1.1.1 would require "fundamental changes" that are "unworkable and deeply problematic". It may be difficult, and it may be contrary to the service Cloudflare wants to run. Those are fair reasons to refuse. They don't turn the decision into a law of physics.

Google and DNS4EU implemented country-specific blocking in France. Cisco has complied with blocking orders in some markets before withdrawing services. Public resolvers already inspect where queries come from for operational reasons, and Cloudflare will use that same location information to switch off Belgium. If geoIP is good enough to deny an entire country, it is good enough to attempt a small denylist, record the errors and be honest about the limits.

That is the same contradiction I found in [Quad9's French withdrawal](quad9-and-france.md). It isn't that the resolver cannot make a geographically limited decision. It has decided that a complete withdrawal is acceptable when enforcing a court-ordered block is not.

The €100,000-a-day penalty changes the commercial calculation, of course. A company can reasonably decide that paying it while litigation continues is untenable. Cloudflare also has its reputation, its global privacy claims and the precedents it might set to protect. But "we won't accept the consequences of this design" is still a different sentence from "the design is impossible".

Cloudflare's post makes the human cost part of its case for withdrawal. It lists hospitals, universities and EU institutions, then says the service will fail without explanation for anyone still using it. Those users aren't parties to the court case, and they don't benefit from being used as evidence in a leverage campaign. They are the part of this story that makes me least comfortable with every participant.

## Belgium will bear the cost twice

Cloudflare's announcement also exposes another limit in the technical solution. IP geolocation isn't perfectly accurate. Cloudflare says users in northern France or the southern Netherlands could be caught in the Belgian switch-off as well.

So the system being used to avoid an allegedly overbroad blocking order can itself overblock people outside the country. The difference is that nobody is likely to fine Cloudflare for refusing those neighbouring users. The inconsistency is operational rather than moral: precise enough to withdraw, not precise enough to comply.

Meanwhile, the users deliberately looking for the blocked streams keep moving. A different resolver, encrypted tunnel or domain changes the immediate route. The court order creates an expensive game of configuration whack-a-mole while users with no interest in the dispute lose a dependable dependency.

## Find the hidden 1.1.1.1s now

If you run a network in Belgium, don't wait for applications to start failing on 2 January. Search for all six of Cloudflare's public resolver addresses:

- `1.1.1.1`
- `1.0.0.1`
- `2606:4700:4700::1111`
- `2606:4700:4700::1001`
- Cloudflare's DNS-over-HTTPS endpoint
- Cloudflare's DNS-over-TLS endpoint

Look in DHCP scopes, router and firewall forwarders, internal resolvers, browser policies, cloud virtual networks, container configuration, Terraform modules and devices with hard-coded DNS. Cloudflare's [1.1.1.1 help page](https://one.one.one.one/help) can test a browser's route, but it won't tell you about a sensor, server or unmanaged network appliance using the same resolver.

Cloudflare says WARP and its Zero Trust services won't be affected. This applies to the public 1.1.1.1 resolver.

The durable fix isn't to move every device from 1.1.1.1 to another famous public address and repeat the assumption. Give the network a resolver you control, give that resolver upstreams, and keep the vendor dependency in one place. If an upstream changes policy or disappears, it should become a configuration change rather than a device hunt.

That's the wider lesson from France and now Belgium. Public DNS isn't a neutral, permanent utility. It's a service operated under the law of whichever place can reach the operator, using location data that is always approximate. Both the court and Cloudflare have decided that millions of bystanders are acceptable participants in a dispute about football streams.

I'm still not convinced that either of them is right.

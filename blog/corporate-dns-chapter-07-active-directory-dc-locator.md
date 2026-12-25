---
title: "Corporate DNS, chapter 7: Active Directory and the DC locator"
authors: simonpainter
tags:
  - dns
  - troubleshooting
  - educational
date: 2026-12-22
---

Active Directory is where a DNS fault can stop being an application problem and become "nobody can log on". In chapter 7 of *Corporate DNS, a truncated response*, I explain the records Active Directory publishes, how a Windows client finds a domain controller and why Microsoft DNS has never been a requirement.
<!-- truncate -->

This is the seventh of my Christmas excerpts. The previous chapter covered resolution architecture. Given how much of my early career was spent around Active Directory, chapters 7 and 8 were the ones I most wanted to get right.

## Where a DNS fault means nobody can log on

The chapter opens like this:

> It is the biggest writer of records, the noisiest reader, and one of the services where a DNS fault shows up not as "a website is slow" but as "nobody can log on". It is also the one most likely to have been initially configured by someone who did not think of themselves as doing DNS at all.

That last point runs through both Active Directory chapters. For a lot of Windows administrators, the first zone they ever created was one the domain controller promotion wizard made for them, and plenty of habits came with that.

## Underscores, at last

Back in chapter 1, I promised that the hostname rules would matter once Active Directory started publishing `_ldap._tcp` records. This is where that promise is kept.

The underscore arrived with RFC 2782 in February 2000, the same month Windows 2000 went on sale. The RFC's reason for it is one of my favourite lines in any RFC:

> In its own words, the underscore "is prepended to the service identifier to avoid collisions with DNS labels that occur in nature".

I explain why that is legal DNS even though it would never be a valid hostname, and where it still caught people out in 2000.

## Reading the records

Every domain controller writes the records it believes DNS should hold about it into a text file called `netlogon.dns`, then tries to register each one. There are more than twenty records for a single domain controller.

That list looks random at first. The chapter shows that it has a clear grammar, and once you can read that grammar, you can debug almost any locator problem with `nslookup` or `dig`.

The part I like best is how sites work:

> This is how Active Directory puts the idea of *nearest* into a protocol that has no idea of distance.

There is also a record that people delete by accident too often:

> The **CNAME under `_msdcs` named after a GUID** is the one engineers most often delete by accident, and the one that matters most to replication.

## The DC locator

The chapter then follows what a Windows client does to find a domain controller: the SRV lookup, the LDAP ping, the site lookup and the second query. Every step depends on DNS, and every step can fail.

One of those failures is a firewall rule rather than a DNS fault, and it catches people out quietly:

> This is the "LDAP ping", and it is why UDP 389 must be open between clients and DCs; firewall teams who allow only TCP 389 break this quietly.

Then there is the problem I have seen more than once:

> And the one we all love the most: the records all exist, but they point at a DC that was decommissioned eighteen months ago and never cleaned up, so a third of logons in a region take thirty seconds longer than the rest.

## "You need Microsoft DNS for Active Directory"

This is the myth I was keenest to deal with. The chapter's answer starts very simply:

> You don't. You never have.

I list what Active Directory needs from a DNS server. The requirements turn out to be a short list. I also explain where the myth came from, and most of it goes back to the promotion wizard:

> Most people clicked Next. Microsoft's own planning guidance has said for years that it *recommends* installing DNS during promotion, because the wizard then creates the delegation and zones correctly. A recommendation for the easy path became, through repetition, a requirement in a lot of people's heads.

The chapter then covers the three arrangements I meet when something other than Windows DNS runs the zone, along with the politics that come with each one.

## An outage that hasn't happened yet

Chapter 9 covers dynamic DNS properly, but chapter 7 explains why Active Directory is the most demanding dynamic DNS client on your network:

> For an ordinary laptop, a failed registration is an inconvenience. You can't reach it by name for a while, and the helpdesk can't remote control it. For a domain controller, a failed registration is an outage that hasn't happened yet.

## What I've left out

I have skipped the move from NetBIOS and WINS to DNS, the full `netlogon.dns` listing and each record's purpose, the registry settings that tune priority and weight, automatic site coverage, how Kerberos ties identity to DNS names, and the detailed options for running Active Directory on a non-Windows DNS platform.

I have also left out what proper domain controller decommissioning means for DNS.

Chapter 8 turns from reading the zone to where it is written: forests, why so many domains are `.local`, and how Active Directory replication turned a zone into a multi-master database.

Have you ever found a domain controller's records outliving the domain controller? [Share your story on LinkedIn](https://lnkd.in/p/e2YwDQ8s).

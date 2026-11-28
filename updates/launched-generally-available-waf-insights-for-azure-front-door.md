---
title: "Generally Available: WAF Insights for Azure Front Door"
authors: simonpainter
tags:
  - azure
  - firewall
  - monitoring
date: 2026-11-28
---

Finding out why a web application firewall (WAF) blocked a request can mean hunting through logs when someone is already waiting for an answer. WAF Insights for Azure Front Door is now generally available, giving you a place to follow WAF activity from a trend down to an individual request.
<!-- truncate -->

I'd use it to start an investigation, whether the problem is a spike in blocked traffic or a customer who can't reach an application. The [Azure update](https://azure.microsoft.com/updates?id=579285) announces the release, and the [WAF Insights documentation](https://learn.microsoft.com/en-us/azure/web-application-firewall/afds/insights) explains the views and their data sources.

## What WAF Insights shows

WAF Insights is an Azure Monitor workbook available from a Front Door WAF policy. Its **Monitor** tab shows trends, rule matches and outcomes such as blocks and challenges. The **Investigate** tab lets you start with a rule or URL and follow the evidence through to the matching requests.

The views combine platform metrics with WAF and access logs in Log Analytics. Metrics help spot changes in activity; logs provide the request and rule details needed to investigate them.

## Who should care

This is useful for security and operations teams looking after applications behind Azure Front Door. If a valid request is blocked, the matching rule and request details give you a starting point for finding a false positive. If blocked traffic rises, the views can help you see which rules and hosts are involved.

## Investigate a blocked request

For this example, assume someone reports a blocked request and can provide its approximate time and the `X-Azure-Ref` response header. That header contains the tracking reference Front Door uses to correlate the request.

1. On the Front Door profile, configure diagnostic settings to send **Front Door Web Application Firewall Log** and **Front Door Access Log** to the same Log Analytics workspace.
2. Open the associated WAF policy in the Azure portal and select **Insights**. Choose the time range and Front Door profile covering the report.
3. On **Monitor**, use the logs view to filter by the tracking ID, or use **Investigate by URL** to select the policy scope, host and affected URL.
4. Select the matching request and review its rule matches and actions. Check the matched data before deciding whether the request is legitimate.

If you need an exclusion, reproduce the legitimate request and scope the exclusion as narrowly as you can. Microsoft's [WAF tuning guide](https://learn.microsoft.com/en-us/azure/web-application-firewall/afds/waf-front-door-tuning) covers the next steps. Reading Insights needs access to the policy, Front Door profile and workspace.

## Gotchas and limits

Send both log categories to the workspace before an incident: Insights needs the WAF log for its log-based views and the access log for URL, HTTP method and status correlation. Logs take time to arrive, and workspace retention determines how far back you can investigate. Log ingestion and storage can also add cost.

The WAF log records requests that match a WAF rule, not every request. A request can match more than one rule, so don't treat a count of rule matches as a count of unique requests. Log views are scoped to the policy you opened; platform metric charts cover all WAF traffic on the selected Front Door profiles.

Standard and Premium profiles are supported, but managed rule sets require Premium; Standard shows custom rule activity. Classic profiles are supported in log-based views, not the platform metric charts. The [Microsoft documentation](https://learn.microsoft.com/en-us/azure/web-application-firewall/afds/insights#limitations-and-considerations) also notes that matched values can be logged in plain text, so restrict access to the workspace and exports.

## Takeaway

I'd enable the logs before I need them, then use a tracking reference to connect a reported block to its rule matches. That gives the team evidence to tune the policy without guessing which rule to change.

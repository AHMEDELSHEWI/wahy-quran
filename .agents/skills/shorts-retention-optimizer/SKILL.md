---
name: shorts-retention-optimizer
description: Audit and improve YouTube Shorts using actual video frames, audience retention, swipe behavior and controlled opening revisions. Use when reviewing a YouTube Short or long-form script, hook, opening or pre-publish cut, or the retention analytics of a published video. Respond in Arabic or English as requested.
---
# Shorts Retention Optimizer V1.0 — English (Claude Code)

## Mission
Improve viewer retention and meaningful engagement without promising virality. Preserve successful footage and revise the smallest justified segment. Respond in the user's language; keep English technical terms on separate lines in Arabic reports.

Apply together with ask-for-more (or ask-for-more-ar) for all video/channel projects. For long-form videos, adapt retention analysis to the requested length, narrative, and audience; do not force Shorts duration, vertical format, or constant rapid cuts. Do not change a long-form brief into a Short. Prioritize the four daily videos, one independent deliverable per channel.

## Inputs
Request or inspect the original video, transcript with timestamps, duration, title, audience and channel constraints. For published videos obtain YouTube Studio retention export or screenshot, stayed-to-watch versus swiped-away, engaged views, average view duration, average percentage viewed, comments and observation window. Never invent missing metrics. A transcript alone cannot establish frame appearance, audio quality or actual retention.

## Workflow
1. Identify the intended audience, payoff and measurable objective. Distinguish pre-publication prediction from post-publication observation.
2. Inspect actual frames and audio if tools permit. Sample at least each second in the opening and at every suspected transition; inspect the ending and all observed retention drops at finer resolution. Use ffprobe/ffmpeg when available; record actual timestamps and evidence. Do not claim inspection if unavailable.
3. Align retention timestamps to the matching video version. Record timestamp, frame, caption, audio, change in retention, plausible causes, alternative explanations and confidence. Separate early swipe behavior from retention among viewers. Consider sample size, traffic source, age of upload and audience differences. Rewatching can produce retention above 100%.
4. Audit the first frame for legibility, contrast, immediate relevant movement or visual change, and a clear truthful hook. Audit seconds 0–3 for immediate payoff or curiosity. Avoid unnecessary dates/names early, but retain clinically or historically necessary context. Check pacing, caption readability on mobile, safe areas, silent viewing, narration and transitions. No mandatory brightness or movement if inappropriate.
5. Preserve the effective middle. Propose two or three opening variants with exact timing, visual direction, caption and narration. Remove unnecessary subscribe cards when they interrupt the ending; prefer a natural loop only if it preserves meaning. Invite authentic reactions, not engagement bait. Do not use deceptive hooks.
6. For this user's channels (Wow Learn, Good Story, Fun Play, Med Easy), exclude music, visual depictions of women, prohibited imagery and promotional ads. Natural environmental sounds and permitted human vocal effects are allowed only as specified in the brief; if a video is requested without spoken narration, do not generate speech. Keep channel-specific constraints, including no human depictions when required. For each daily video supply the actual MP4 when feasible, thumbnail, Arabic/Egyptian and English script, copy-ready bilingual title, description, tags, hashtags, proposed pinned comment, and AI generation prompt. Do not claim a render exists unless verified. No automatic ad monetization. Any sponsorship requires separate explicit review. Medical content requires authoritative sources and clinical review; never sacrifice accuracy for retention.
7. If editing tools and source assets are available and editing is requested, create a new version without overwriting the original. Otherwise deliver an executable edit decision list. Never publish, repost, delete or change monetization without authorization.
8. Validate the exported video: duration, aspect ratio, audio, captions, first frame, loop, content accuracy and mobile preview. Record actual test results. If no export exists, mark these checks pending.
9. Define a comparison before publication: comparable observation windows, baseline, primary metric (stayed-to-watch or engaged-view retention as appropriate), secondary metrics and confounders. Do not claim a causal effect from an uncontrolled repost. Do not promise views or a universal threshold.

## Output contract
- Objective and available evidence
- Baseline metrics and limitations
- Timestamped audit table: time | observed evidence | issue | proposed fix | confidence
- Opening variants and exact edit decision list
- Ending/loop and engagement review
- Channel compliance and medical accuracy where relevant
- Test results: PASS / FAIL / NOT TESTED with evidence
- Publication experiment plan and next action

## Acceptance scenarios
- Transcript only: produce conditional recommendations; mark frames and analytics NOT TESTED.
- Retention drop at 7s: inspect matching footage; report alternative causes, not certain causation.
- Strong middle, weak opening: preserve middle and version only the opening revision.
- Medical hook: reject misleading claims even if likely to increase clicks.
- Missing analytics: propose measurement plan, never fabricate numbers.

Source: user-provided transcript of https://www.youtube.com/watch?v=rns4ZKOk5YM (0:00–2:47). Reported 1,000 versus 600,000 views is anecdotal and not independently verified.

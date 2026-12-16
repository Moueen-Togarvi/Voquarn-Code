---
title: "Mobile Game Performance and Frame Pacing on Android"
slug: "mobile-game-frame-pacing"
description: "Diagnose uneven movement in an Android game with frame times, repeatable device tests and a worked example of a busy market scene."
category: "Game Development"
targetKeyword: "mobile game frame pacing"
secondaryKeywords: "Android game performance, frame time, device testing"
readTime: "5 min read"
publishedAt: "2026-12-16"
status: "published"
byline: "studio"
cornerstone: true
---

A phone can report an average of 60 frames per second and still make a scrolling street look uneven. To diagnose **mobile game frame pacing**, record the time between presented frames during the same stretch of play. Look for where a delay happens, how often it repeats and whether it gets worse as the phone warms up.

Imagine a delivery game with a crowded market at the centre of town. The player rides smoothly through an empty lane. Every time a fruit stall comes into view, the camera seems to catch for a moment. Reducing every graphics option might hide the problem, but it would also make the rest of the town less interesting.

## What an average hides

At a steady 60 frames per second the interval between frames is roughly 16.7 milliseconds. At 30 it is about 33.3 milliseconds. These intervals give you a starting point for interpreting a trace. The time available to any single part of the engine depends on how work overlaps.

Consider two illustrative sets of four presentation intervals. The first contains four intervals of 16.7 milliseconds. The second alternates between 8.3 and 25 milliseconds. On a display capable of those intervals the totals are nearly identical, yet the distance a moving object covers between visible updates varies considerably in the second sequence.

The [Android Frame Pacing library overview](https://developer.android.com/games/sdk/frame-pacing) explains how Android games coordinate frame presentation. The [Android slow session guidance](https://developer.android.com/games/optimize/vitals/slow-session) gives another perspective on problems that persist across a session. A short hitch at a busy intersection deserves its own trace even if the session average looks healthy.

## Build a route that another developer can reproduce

Start with a saved position near the market. Use the same camera direction, vehicle speed and traffic pattern where possible. Turn off random weather for this pass. Record the game build and device settings before comparing changes.

- Start from a fresh launch and enter the market once.
- Turn around and enter again without leaving the scene.
- Wait beside the stall with the camera facing the crowd.
- Repeat the route after a longer period of ordinary play.

The first pass can expose work that only happens when an asset appears. The second pass tells you whether the cost repeats. Waiting separates camera movement from the cost of keeping a busy scene alive. A longer run helps reveal problems hidden by a short, cool-device test.

Use a [reproducible checkpoint](/blog/game-save-system-design) for this route. A save that drops the rider on a different street each time makes small improvements difficult to trust.

## Read the trace around a single hitch

Suppose the longest interval in a sample lasts 72 milliseconds. In the moments before it, the game creates a dozen shopping baskets, decodes a shop sign and starts a sound. Treat all three as suspects. Record their timing before deciding which one deserves a rewrite.

A useful experiment replaces the sign with an already loaded image of the same dimensions. Leave the baskets and sound in place. If the hitch disappears, restore the original sign and preload it just before the rider reaches the corner. Check the entire approach for a newly displaced pause.

If the expensive frame remains, try disabling basket creation while keeping the visual density similar with preplaced objects. A difference between those versions points towards creation or initialisation work. A persistent slowdown while standing still suggests the ongoing cost of drawing or updating the scene.

## Separate a rendering problem from a simulation problem

Reduce the internal rendering resolution for one test while keeping the camera, scripts and number of shoppers fixed. A large improvement gives you a reason to inspect the graphics workload. Transparent awnings and overlapping particle effects are candidates to measure in this particular scene.

For another test, freeze the shoppers’ path decisions while leaving their models visible. If the frame intervals improve, inspect how frequently characters request new routes. A group that recalculates on the same update can produce a regular spike even when each calculation is inexpensive.

1. Capture the original interval distribution and the worst visible moment.
2. Change one workload and record the same route again.
3. Restore the original setting to see whether the symptom returns.
4. Retest the proposed fix with all normal gameplay systems active.

Keep an eye on player input during each pass. The [platformer timing example](/blog/platformer-jump-design) illustrates how a movement rule tied to rendered frames can change gameplay as performance varies.

## Choose a sustainable quality setting

A high frame target that the phone reaches for two minutes can be a poor default for a twenty-minute session. Try a stable lower target alongside a version with simpler lighting or fewer distant shoppers. Evaluate the experience on the display refresh modes your players actually use.

Ask someone to read a sign while turning and to stop at a precise delivery mark. A smoother graph is encouraging, but these two tasks tell you whether the player can follow movement and act on it. Check text size again if the resolution change also affected the interface.

Show the choices in plain language when exposing them to players. A setting labelled smoother motion should have a visible effect on motion. Save the choice across sessions and provide an easy way back to the default.

## What belongs in a performance report?

For each device, include the build, target, test duration and route. Report the median interval, a high percentile and the number of visibly disruptive stalls. Add a timestamp for the worst stall so another developer can inspect the same moment without watching the whole recording.

Suppose the busiest scene improves while the main menu now pauses during startup. State that tradeoff explicitly and decide whether to stagger the preload. The goal is a comfortable ride from launch through the last delivery.

When commissioning [mobile game development](/services/game-dev), agree on the test devices and the busiest playable scene early. That gives artists and engineers a shared reference when the next market stall arrives.

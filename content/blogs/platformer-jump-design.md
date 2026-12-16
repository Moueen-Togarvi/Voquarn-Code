---
title: "Platformer Jump Design with Coyote Time and Input Buffering"
slug: "platformer-jump-design"
description: "Calculate jump height, airtime and platform spacing, then test coyote time and buffered inputs with a reproducible platformer movement exercise."
category: "Game Development"
targetKeyword: "platformer jump design"
secondaryKeywords: "coyote time, jump buffering, game physics"
readTime: "5 min read"
publishedAt: "2026-12-16"
status: "published"
byline: "studio"
cornerstone: true
---

A platformer jump feels fair when the height, distance and input window agree with what the player sees. Start with the gap you want someone to cross. Calculate the motion that fits it, then add **coyote time** for a slightly late press and **jump buffering** for a slightly early one.

Consider a tiny rooftop game in which a gardener carries seedlings across an alley. The gardener needs to reach a ledge two tiles above the starting point. A long run-up should help with distance, while a stationary jump should still clear the height. Those are useful constraints for your first movement test.

## Choose a height and time to the apex

Use a positive upward axis for the maths. Suppose the top of the jump should sit 2.5 tiles above the ground after 0.4 seconds. Assume constant downward acceleration and ignore collisions during flight. You can derive both values you need from these two design choices.

Gravity magnitude equals twice the height divided by the square of the time to the apex. In this case five divided by 0.16 gives 31.25 tiles per second squared. Initial upward speed equals twice the height divided by time to the apex, which gives 12.5 tiles per second.

If your engine treats downward as positive, reverse the sign of the launch velocity. If your art uses 32 pixels per tile, multiply tile measurements by 32 once at the boundary. Mixing pixels and tiles halfway through a calculation can produce an impressive but unplayable launch.

## Calculate how far the player can travel

With equal takeoff and landing heights, the complete arc lasts 0.8 seconds. A character already travelling at six tiles per second covers 4.8 tiles in that time. A four-tile gap therefore leaves some margin for a running approach.

A higher platform shortens the useful travel window. The gardener reaches two tiles on the way up after about 0.22 seconds and crosses the same height on the way down after about 0.58 seconds. At full running speed the second crossing occurs around 3.47 tiles from takeoff.

- Mark the starting edge and the character’s foot position.
- Draw the intended arc through the centre of the character.
- Record where the collision shape actually touches the ledge.
- Try the same gap from rest and from a full run.

These figures describe a point moving through empty space. Character width, acceleration and the way your engine resolves contact all influence the playable distance. Keep a test room with visible grid lines so the differences are easy to measure.

## Give late presses a short grace period

Coyote time lets someone jump just after walking off an edge. Begin with an experimental window of 80 milliseconds. Store the last time the character stood on valid ground and check elapsed simulation time when a jump is requested.

Consume that opportunity when the character jumps. Otherwise pressing twice quickly can produce an accidental second jump. A character who deliberately launched from a platform should have to land before earning another ordinary ground jump.

Test a moving platform separately. If it carries the gardener horizontally, decide how much of that speed survives takeoff. A generous grace period combined with full platform momentum can turn a previously unreachable shortcut into the fastest route through the level.

## Remember an early jump without repeating it

Jump buffering solves the opposite problem. The player presses jump a moment before landing and expects to bounce straight into the next arc. Store the time of a fresh press and keep it eligible for a short interval, perhaps 100 milliseconds in this experiment.

On the first grounded update, consume a valid buffered press and start the jump. Clear it immediately. Treat a held button separately if your design uses hold duration to control height. Otherwise a single long press may trigger several jumps while the player waits to land.

1. Press just before landing and expect one new launch.
2. Press well before landing and expect the request to expire.
3. Hold through several landings and check the intended repeat rule.
4. Pause during a pending request and verify the decision on resume.

If players frequently bounce when they intended to stop, shorten the buffer or clear it on a deliberate cancel action. Ask about the last input they remember making before you change the animation.

## Keep timing independent of the display

A six-frame window lasts a tenth of a second at 60 frames per second and twice as long at 30. Use simulation time or a known fixed update interval for movement decisions. Record the press early enough that a quick tap between updates survives until the movement code can read it.

Godot’s [physics interpolation introduction](https://docs.godotengine.org/en/stable/tutorials/physics/interpolation/physics_interpolation_introduction.html) explains the relationship between physics updates and visible frames. For a browser build, [MDN’s animation timing reference](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) describes the callback timestamp. Visual smoothness and input eligibility deserve separate tests.

If the arc looks uneven only on one device, use the [frame pacing investigation](/blog/mobile-game-frame-pacing) to examine delivery before changing gravity.

## Build a movement room you can return to

Keep a low ceiling, a raised ledge, a flat gap and a moving platform in one developer room. Each tests a different assumption. Paint a small mark where the player pressed jump and another where the launch actually started. A recording of those marks often settles a debate about whether the jump was late.

Have someone cross the room without explaining either timing aid. If they consistently clear the flat gap but miss the raised one, revisit the shorter landing window before making every jump more powerful. A change that fixes one obstacle can erase the challenge from the rest of the game.

Use the [one-room prototype method](/blog/game-prototype-core-loop) to decide when the movement is ready for a full level. Keep the room in your [game development](/services/game-dev) acceptance tests so future changes to collision shapes, animation or camera movement can be checked against the same baseline.

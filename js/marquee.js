(function () {
  "use strict";

  var marquee = document.querySelector("#feedbacks .marquee");
  var track = marquee && marquee.querySelector(".marquee-track");
  if (!track || typeof track.getAnimations !== "function") return;

  var DRAG_THRESHOLD_PX = 6;
  var FRICTION_PER_FRAME = 0.94;
  var MIN_VELOCITY_PX_PER_MS = 0.02;
  var FRAME_MS = 16;
  var MAX_FRAME_MS = 64;
  var MAX_VELOCITY_PX_PER_MS = 4;

  var pointerId = null;
  var startX = 0;
  var lastX = 0;
  var lastTime = 0;
  var velocity = 0;
  var isDragging = false;
  var inertiaFrame = 0;

  function getAnimations() {
    return track.getAnimations({ subtree: true }).filter(function (animation) {
      return animation.animationName === "marquee-scroll";
    });
  }

  function getLoopDistance() {
    var cards = track.children;
    var half = Math.floor(cards.length / 2);
    if (!half) return 0;
    return cards[half].offsetLeft - cards[0].offsetLeft;
  }

  function shift(deltaX) {
    var animations = getAnimations();
    var distance = getLoopDistance();
    if (!animations.length || !distance) return false;

    var duration = animations[0].effect.getComputedTiming().duration;
    var current = animations[0].currentTime;
    if (typeof duration !== "number" || !duration || current === null) return false;

    var next = (Number(current) - (deltaX / distance) * duration) % duration;
    if (next < 0) next += duration;
    if (!isFinite(next)) return false;

    animations.forEach(function (animation) {
      animation.currentTime = next;
    });
    return true;
  }

  function stopInertia() {
    if (inertiaFrame) window.cancelAnimationFrame(inertiaFrame);
    inertiaFrame = 0;
  }

  function startInertia() {
    var previous = null;

    function step(now) {
      var elapsed = previous === null ? 0 : Math.min(Math.max(now - previous, 0), MAX_FRAME_MS);
      previous = now;
      velocity *= Math.pow(FRICTION_PER_FRAME, elapsed / FRAME_MS);
      if (Math.abs(velocity) < MIN_VELOCITY_PX_PER_MS || !shift(velocity * elapsed)) {
        inertiaFrame = 0;
        return;
      }
      inertiaFrame = window.requestAnimationFrame(step);
    }

    inertiaFrame = window.requestAnimationFrame(step);
  }

  function endDrag() {
    if (pointerId === null) return;
    var wasDragging = isDragging;
    pointerId = null;
    isDragging = false;
    marquee.classList.remove("is-dragging");
    if (wasDragging && Math.abs(velocity) >= MIN_VELOCITY_PX_PER_MS) startInertia();
  }

  marquee.addEventListener("pointerdown", function (event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (!getAnimations().length) return;
    stopInertia();
    pointerId = event.pointerId;
    startX = lastX = event.clientX;
    lastTime = event.timeStamp;
    velocity = 0;
    isDragging = false;
  });

  marquee.addEventListener("pointermove", function (event) {
    if (event.pointerId !== pointerId) return;

    if (!isDragging) {
      if (Math.abs(event.clientX - startX) < DRAG_THRESHOLD_PX) return;
      isDragging = true;
      marquee.classList.add("is-dragging");
      marquee.setPointerCapture(pointerId);
    }

    var deltaX = event.clientX - lastX;
    var elapsed = event.timeStamp - lastTime;
    if (elapsed > 0) {
      velocity = Math.max(-MAX_VELOCITY_PX_PER_MS, Math.min(MAX_VELOCITY_PX_PER_MS, deltaX / elapsed));
    }
    lastX = event.clientX;
    lastTime = event.timeStamp;
    shift(deltaX);
  });

  marquee.addEventListener("pointerup", endDrag);
  marquee.addEventListener("pointercancel", endDrag);

  marquee.addEventListener("dragstart", function (event) {
    event.preventDefault();
  });

  marquee.addEventListener("wheel", function (event) {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    if (!shift(-event.deltaX)) return;
    stopInertia();
    event.preventDefault();
  }, { passive: false });
})();

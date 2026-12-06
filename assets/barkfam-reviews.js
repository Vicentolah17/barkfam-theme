import { Component } from '@theme/component';
import { prefersReducedMotion } from '@theme/utilities';

/**
 * Previous and next buttons for the BarkFam reviews slider.
 *
 * The track is a scroll-snap row, so it already swipes and scrolls by keyboard
 * without this script. The buttons move one review at a time and wrap around
 * at either end. scrollIntoView keeps the stepping correct in RTL.
 *
 * @typedef {{ track: HTMLElement }} Refs
 * @extends {Component<Refs>}
 */
class BarkfamReviewsComponent extends Component {
  requiredRefs = ['track'];

  /** Shows the previous review, or the last one from the first. */
  previous() {
    this.#step(-1);
  }

  /** Shows the next review, or the first one from the last. */
  next() {
    this.#step(1);
  }

  /**
   * @param {number} direction - -1 for previous, 1 for next
   */
  #step(direction) {
    const { track } = this.refs;
    const slides = Array.from(track.children).filter((child) => child instanceof HTMLElement);
    if (slides.length < 2 || track.clientWidth === 0) return;

    // The current slide is the one whose start is nearest the scroll position, so
    // slides narrower than the track (several in view) step one at a time too
    const start = slides[0].offsetLeft;
    const scrolled = Math.abs(track.scrollLeft);
    let current = 0;
    slides.forEach((slide, index) => {
      if (Math.abs(slide.offsetLeft - start - scrolled) < Math.abs(slides[current].offsetLeft - start - scrolled)) {
        current = index;
      }
    });

    // Past the last slide that can still scroll into the start, wrap to the first
    const atEnd = scrolled + track.clientWidth >= track.scrollWidth - 2;
    const next = direction > 0 && atEnd ? slides.length : current + direction;
    const target = slides[(next + slides.length) % slides.length];
    if (!target) return;

    target.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'start',
    });
  }
}

if (!customElements.get('barkfam-reviews-component')) {
  customElements.define('barkfam-reviews-component', BarkfamReviewsComponent);
}

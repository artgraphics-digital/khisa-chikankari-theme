/**
 * Khisa Chikankari — Master Theme JavaScript (theme.js)
 * Lightweight, vanilla JavaScript for Online Store 2.0
 */

(function () {
  'use strict';

  function getRoute(key, fallback) {
    return (window.KhisaConfig && window.KhisaConfig.routes && window.KhisaConfig.routes[key]) || fallback;
  }

  // --------------------------------------------------------------------------
  // 1. Navigation & Search Controller
  // --------------------------------------------------------------------------
  const khisaTheme = {
    init: function () {
      this.bindEvents();
      this.initHeaderScroll();
    },

    initHeaderScroll: function () {
      const header = document.querySelector('.khisa-header');
      if (!header) return;

      const updateHeaderState = () => {
        const currentHeader = document.querySelector('.khisa-header');
        if (!currentHeader) return;
        if (window.scrollY > 40) {
          currentHeader.classList.add('is-scrolled');
        } else {
          currentHeader.classList.remove('is-scrolled');
        }
      };

      updateHeaderState();
      if (!this._scrollBound) {
        this._scrollBound = true;
        window.addEventListener('scroll', updateHeaderState, { passive: true });
      }
    },

    bindEvents: function () {
      if (this._eventsBound) return;
      this._eventsBound = true;
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.closeMobileNav();
          this.closeSearchModal();
          if (window.khisaDrawer) window.khisaDrawer.close();
          if (window.khisaProduct) window.khisaProduct.closeSizeModal();
        }
      });
    },

    toggleMobileNav: function () {
      const nav = document.getElementById('khisa-mobile-nav');
      if (nav) {
        const isOpen = nav.classList.toggle('is-open');
        nav.setAttribute('aria-hidden', String(!isOpen));
        document.body.style.overflow = isOpen ? 'hidden' : '';
      }
    },

    closeMobileNav: function () {
      const nav = document.getElementById('khisa-mobile-nav');
      if (nav) {
        nav.classList.remove('is-open');
        nav.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }
    },

    toggleSearchModal: function () {
      const modal = document.getElementById('khisa-search-modal');
      if (modal) {
        const isOpen = modal.classList.toggle('is-open');
        modal.setAttribute('aria-hidden', String(!isOpen));
        if (isOpen) {
          const input = modal.querySelector('input[type="search"]');
          if (input) setTimeout(() => input.focus(), 150);
          document.body.style.overflow = 'hidden';
        } else {
          document.body.style.overflow = '';
        }
      }
    },

    closeSearchModal: function () {
      const modal = document.getElementById('khisa-search-modal');
      if (modal) {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }
    }
  };

  // --------------------------------------------------------------------------
  // 2. Cart Drawer Controller (AJAX & Free Shipping Threshold)
  // --------------------------------------------------------------------------
  const khisaDrawer = {
    isOpen: false,

    open: function () {
      const drawer = document.getElementById('khisa-cart-drawer');
      if (drawer) {
        drawer.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        this.isOpen = true;
      }
    },

    close: function () {
      const drawer = document.getElementById('khisa-cart-drawer');
      if (drawer) {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        this.isOpen = false;
      }
    },

    formatMoney: function (cents) {
      if (cents === null || cents === undefined) return '₹0';
      const num = Number(cents);
      const format = (window.KhisaConfig && window.KhisaConfig.moneyFormat) || '₹{{amount_no_decimals}}';
      const amountWithDecimals = (num / 100).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
      const amountNoDecimals = Math.round(num / 100).toLocaleString('en-IN');

      if (typeof format === 'string' && format.includes('{{')) {
        return format
          .replace(/\{\{\s*amount_no_decimals_with_comma_separator\s*\}\}/g, amountNoDecimals)
          .replace(/\{\{\s*amount_no_decimals\s*\}\}/g, amountNoDecimals)
          .replace(/\{\{\s*amount_with_comma_separator\s*\}\}/g, amountWithDecimals)
          .replace(/\{\{\s*amount\s*\}\}/g, amountWithDecimals)
          .replace(/<[^>]+>/g, '');
      }
      return '₹' + amountNoDecimals;
    },

    updateDrawerUI: function (cart) {
      const counter = document.getElementById('khisa-cart-counter');
      if (counter) counter.textContent = cart.item_count;

      const drawerCount = document.getElementById('khisa-drawer-count');
      if (drawerCount) drawerCount.textContent = `(${cart.item_count} ${cart.item_count === 1 ? 'item' : 'items'})`;

      const subtotal = document.getElementById('khisa-drawer-subtotal');
      if (subtotal) subtotal.textContent = this.formatMoney(cart.total_price);

      const threshold = (window.KhisaConfig && window.KhisaConfig.freeShippingThreshold) || 500000;
      const progressTrack = document.getElementById('khisa-shipping-progress');
      if (progressTrack) {
        const progressBar = progressTrack.querySelector('.khisa-shipping-progress__bar');
        const progressText = document.getElementById('khisa-shipping-text');
        const diff = threshold - cart.total_price;
        const pct = Math.min(100, Math.round((cart.total_price / threshold) * 100));

        if (progressBar) progressBar.style.width = pct + '%';
        if (progressText) {
          if (diff <= 0) {
            progressText.textContent = (window.KhisaConfig && window.KhisaConfig.freeShippingText) || 'You have unlocked complimentary domestic dispatch.';
          } else {
            progressText.textContent = `Add ${this.formatMoney(diff)} more for complimentary atelier dispatch.`;
          }
        }
      }

      const itemsContainer = document.getElementById('khisa-drawer-items');
      const footer = document.getElementById('khisa-drawer-footer');

      if (itemsContainer) {
        if (cart.item_count === 0) {
          itemsContainer.innerHTML = `
            <div class="khisa-cart-drawer__empty">
              <div class="khisa-cart-drawer__empty-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M19.5 4.5l-15 15"/>
                  <path d="M18.5 3.5a1.414 1.414 0 0 1 2 2l-1.5 1.5-2-2z"/>
                  <ellipse cx="18.8" cy="5.2" rx="0.4" ry="0.8" transform="rotate(-45 18.8 5.2)" fill="currentColor"/>
                </svg>
              </div>
              <p class="khisa-cart-drawer__empty-text">Your wardrobe selection is currently empty.</p>
              <a href="${getRoute('cart_url', '/collections/all').replace('/cart', '/collections/all')}" class="khisa-btn khisa-btn--secondary" onclick="window.khisaDrawer.close()">
                Explore The Archive
              </a>
            </div>
          `;
          if (footer) footer.style.display = 'none';
        } else {
          let html = '<div class="khisa-cart-items-list">';
          cart.items.forEach((item) => {
            const imgSrc = item.featured_image && item.featured_image.url ? item.featured_image.url : '';
            html += `
              <div class="khisa-cart-item" data-line-key="${item.key}">
                <div class="khisa-cart-item__media">
                  ${imgSrc ? `<img src="${imgSrc}" alt="${item.title}" width="80" height="100" loading="lazy">` : ''}
                </div>
                <div class="khisa-cart-item__details">
                  <div class="khisa-cart-item__head">
                    <h4 class="khisa-cart-item__title"><a href="${item.url}">${item.product_title}</a></h4>
                    <button type="button" class="khisa-cart-item__remove" aria-label="Remove ${item.title}" onclick="window.khisaDrawer.changeQuantity('${item.key}', 0)">✕</button>
                  </div>
                  ${item.variant_title && item.variant_title !== 'Default Title' ? `<span class="khisa-cart-item__variant">${item.variant_title}</span>` : ''}
                  <div class="khisa-cart-item__bottom">
                    <div class="khisa-qty-stepper">
                      <button type="button" class="khisa-qty-stepper__btn" aria-label="Decrease quantity" onclick="window.khisaDrawer.changeQuantity('${item.key}', ${item.quantity - 1})">-</button>
                      <span class="khisa-qty-stepper__val">${item.quantity}</span>
                      <button type="button" class="khisa-qty-stepper__btn" aria-label="Increase quantity" onclick="window.khisaDrawer.changeQuantity('${item.key}', ${item.quantity + 1})">+</button>
                    </div>
                    <span class="khisa-cart-item__price">${this.formatMoney(item.final_line_price)}</span>
                  </div>
                </div>
              </div>
            `;
          });
          html += '</div>';
          itemsContainer.innerHTML = html;

          if (footer) footer.style.display = 'flex';
        }
      }
    },

    changeQuantity: function (key, qty) {
      const changeUrl = getRoute('cart_change_url', '/cart/change') + '.js';
      fetch(changeUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ id: key, quantity: qty })
      })
        .then((res) => res.json())
        .then((cart) => {
          this.updateDrawerUI(cart);
        })
        .catch((err) => console.error('Error changing cart quantity:', err));
    },

    updateNote: function (note) {
      const updateUrl = getRoute('cart_update_url', '/cart/update') + '.js';
      fetch(updateUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ note: note })
      }).catch((err) => console.error('Error updating cart note:', err));
    },

    addItem: function (form) {
      const addUrl = getRoute('cart_add_url', '/cart/add') + '.js';
      const formData = new FormData(form);
      fetch(addUrl, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: formData
      })
        .then((res) => {
          if (!res.ok) throw new Error('Unable to add item');
          return res.json();
        })
        .then(() => {
          return fetch('/cart.js').then((res) => res.json());
        })
        .then((cart) => {
          this.updateDrawerUI(cart);
          this.open();
        })
        .catch((err) => {
          console.error('Error adding to bag:', err);
        });
    },

    // Demo Mode for theme preview before products are loaded
    openDemo: function (title, priceStr) {
      const itemsContainer = document.getElementById('khisa-drawer-items');
      if (itemsContainer) {
        itemsContainer.innerHTML = `
          <div class="khisa-cart-items-list">
            <div class="khisa-cart-item">
              <div class="khisa-cart-item__media" style="display:flex;align-items:center;justify-content:center;background:var(--khisa-soft-tint);">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" style="color:var(--khisa-terracotta);">
                  <path d="M19.5 4.5l-15 15"/>
                  <path d="M18.5 3.5a1.414 1.414 0 0 1 2 2l-1.5 1.5-2-2z"/>
                </svg>
              </div>
              <div class="khisa-cart-item__details">
                <div class="khisa-cart-item__head">
                  <h4 class="khisa-cart-item__title"><a href="#">${title}</a></h4>
                  <button type="button" class="khisa-cart-item__remove" onclick="this.closest('.khisa-cart-item').remove()">✕</button>
                </div>
                <span class="khisa-cart-item__variant">Size: S • Pure Mulmul</span>
                <div class="khisa-cart-item__bottom">
                  <span class="khisa-caption">Quantity: 1</span>
                  <span class="khisa-cart-item__price">${priceStr}</span>
                </div>
              </div>
            </div>
          </div>
        `;
      }
      const subtotal = document.getElementById('khisa-drawer-subtotal');
      if (subtotal) subtotal.textContent = priceStr;
      const counter = document.getElementById('khisa-cart-counter');
      if (counter) counter.textContent = '1';
      const footer = document.getElementById('khisa-drawer-footer');
      if (footer) footer.style.display = 'flex';
      this.open();
    }
  };

  // --------------------------------------------------------------------------
  // 3. Product Detail Page (PDP) Controller
  // --------------------------------------------------------------------------
  const khisaProduct = {
    variants: [],

    init: function () {
      const variantsEl = document.getElementById('khisa-product-variants');
      if (variantsEl) {
        try {
          this.variants = JSON.parse(variantsEl.textContent);
        } catch (e) {
          this.variants = [];
        }
      }

      const form = document.getElementById('khisa-product-form');
      if (form) {
        form.addEventListener('submit', (e) => {
          const useDrawer = !window.KhisaConfig || window.KhisaConfig.enableCartDrawer !== false;
          if (useDrawer) {
            e.preventDefault();
            window.khisaDrawer.addItem(form);
          }
        });
      }
    },

    switchImage: function (thumbBtn) {
      const mainImg = document.getElementById('khisa-main-pdp-img');
      const newSrc = thumbBtn.getAttribute('data-img-src');
      if (mainImg && newSrc) {
        mainImg.src = newSrc;
      }
      document.querySelectorAll('.khisa-pdp__thumb-btn').forEach((btn) => {
        btn.classList.remove('khisa-pdp__thumb-btn--active');
      });
      thumbBtn.classList.add('khisa-pdp__thumb-btn--active');
    },

    incrementQty: function () {
      const input = document.getElementById('khisa-pdp-qty-input');
      if (input) input.value = parseInt(input.value || 1, 10) + 1;
    },

    decrementQty: function () {
      const input = document.getElementById('khisa-pdp-qty-input');
      if (input && parseInt(input.value, 10) > 1) {
        input.value = parseInt(input.value, 10) - 1;
      }
    },

    openSizeModal: function () {
      const modal = document.getElementById('khisa-size-modal');
      if (modal) {
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      }
    },

    closeSizeModal: function () {
      const modal = document.getElementById('khisa-size-modal');
      if (modal) {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }
    },

    onVariantChange: function () {
      const optionGroups = document.querySelectorAll('.khisa-pdp__option-group');
      const selectedOptions = [];

      optionGroups.forEach((group) => {
        const checked = group.querySelector('.khisa-pill-input:checked');
        const labelDisplay = group.querySelector('.khisa-pdp__selected-val');
        if (checked) {
          selectedOptions.push(checked.value);
          if (labelDisplay) labelDisplay.textContent = checked.value;
        }
      });

      if (!this.variants.length) return;

      const matchedVariant = this.variants.find((v) => {
        return selectedOptions.every((val, idx) => v.options[idx] === val);
      });

      const variantInput = document.getElementById('khisa-selected-variant-id');
      const addBtn = document.getElementById('khisa-add-to-cart-btn');
      const addBtnText = addBtn ? addBtn.querySelector('.khisa-pdp__add-btn-text') : null;
      const priceWrap = document.querySelector('.khisa-pdp__price-wrap .khisa-price');

      if (!matchedVariant) {
        if (addBtn) addBtn.disabled = true;
        if (addBtnText) addBtnText.textContent = addBtn.getAttribute('data-unavailable-label') || 'Unavailable';
        return;
      }

      if (variantInput) variantInput.value = matchedVariant.id;

      // Update URL without reload
      if (window.history && window.history.replaceState) {
        const url = new URL(window.location.href);
        url.searchParams.set('variant', matchedVariant.id);
        window.history.replaceState({}, '', url.toString());
      }

      // Update Add to Cart button state
      if (addBtn && addBtnText) {
        if (matchedVariant.available) {
          addBtn.disabled = false;
          addBtnText.textContent = addBtn.getAttribute('data-add-label') || 'Add to Wardrobe';
        } else {
          addBtn.disabled = true;
          addBtnText.textContent = addBtn.getAttribute('data-sold-out-label') || 'Artisanal Run Reserved';
        }
      }

      // Update Price
      if (priceWrap) {
        const regularEl = priceWrap.querySelector('.khisa-price__regular');
        let compareEl = priceWrap.querySelector('.khisa-price__compare');
        if (regularEl) regularEl.textContent = window.khisaDrawer.formatMoney(matchedVariant.price);

        if (matchedVariant.compare_at_price && matchedVariant.compare_at_price > matchedVariant.price) {
          priceWrap.classList.add('khisa-price--on-sale');
          if (!compareEl) {
            compareEl = document.createElement('span');
            compareEl.className = 'khisa-price__compare';
            priceWrap.appendChild(compareEl);
          }
          compareEl.textContent = window.khisaDrawer.formatMoney(matchedVariant.compare_at_price);
        } else {
          priceWrap.classList.remove('khisa-price--on-sale');
          if (compareEl) compareEl.remove();
        }
      }

      // Switch main image if variant has featured_media or featured_image
      const mediaSrc = (matchedVariant.featured_media && matchedVariant.featured_media.preview_image && matchedVariant.featured_media.preview_image.src)
        || (matchedVariant.featured_image && matchedVariant.featured_image.src);
      if (mediaSrc) {
        const mainImg = document.getElementById('khisa-main-pdp-img');
        if (mainImg) mainImg.src = mediaSrc;
      }
    }
  };

  function bindQuickAddButtons() {
    document.querySelectorAll('[data-quick-add]').forEach((btn) => {
      if (btn.dataset.khisaBound) return;
      btn.dataset.khisaBound = 'true';
      btn.addEventListener('click', function () {
        const variantId = this.getAttribute('data-quick-add');
        if (variantId) {
          const fakeForm = document.createElement('form');
          const input = document.createElement('input');
          input.name = 'id';
          input.value = variantId;
          fakeForm.appendChild(input);
          window.khisaDrawer.addItem(fakeForm);
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 3B. Editorial Carousel Controller (Four Silhouettes & Auto-Scroll)
  // --------------------------------------------------------------------------
  function initCarousels() {
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.querySelectorAll('[data-khisa-carousel]').forEach((carousel) => {
      if (carousel._khisaCarouselCleanup) {
        carousel._khisaCarouselCleanup();
      }

      const track = carousel.querySelector('[data-carousel-track]');
      const prevBtn = carousel.querySelector('[data-carousel-prev]');
      const nextBtn = carousel.querySelector('[data-carousel-next]');
      if (!track) return;

      const getStepSize = () => {
        const card = track.querySelector('[data-carousel-card]');
        if (!card) return track.clientWidth * 0.8;
        const styles = window.getComputedStyle(track);
        const gap = parseFloat(styles.columnGap || styles.gap || '24') || 24;
        return card.getBoundingClientRect().width + gap;
      };

      const scrollStep = (direction) => {
        const step = getStepSize();
        const maxScroll = track.scrollWidth - track.clientWidth;
        if (maxScroll <= 2) return;

        if (direction > 0) {
          if (track.scrollLeft >= maxScroll - 4) {
            track.scrollTo({ left: 0, behavior: 'smooth' });
          } else {
            track.scrollBy({ left: step, behavior: 'smooth' });
          }
        } else {
          if (track.scrollLeft <= 4) {
            track.scrollTo({ left: maxScroll, behavior: 'smooth' });
          } else {
            track.scrollBy({ left: -step, behavior: 'smooth' });
          }
        }
      };

      const onPrev = () => scrollStep(-1);
      const onNext = () => scrollStep(1);

      if (prevBtn) prevBtn.addEventListener('click', onPrev);
      if (nextBtn) nextBtn.addEventListener('click', onNext);

      let timerId = null;
      const autoplayEnabled = carousel.getAttribute('data-autoplay') === 'true' && !prefersReducedMotion;
      const intervalMs = (parseInt(carousel.getAttribute('data-autoplay-speed') || '5', 10) || 5) * 1000;

      const stopAutoplay = () => {
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
      };

      const startAutoplay = () => {
        stopAutoplay();
        if (!autoplayEnabled) return;
        timerId = setInterval(() => scrollStep(1), intervalMs);
      };

      const onMouseEnter = () => stopAutoplay();
      const onMouseLeave = () => startAutoplay();
      const onFocusIn = () => stopAutoplay();
      const onFocusOut = (e) => {
        if (!carousel.contains(e.relatedTarget)) startAutoplay();
      };
      const onTouchStart = () => stopAutoplay();

      carousel.addEventListener('mouseenter', onMouseEnter);
      carousel.addEventListener('mouseleave', onMouseLeave);
      carousel.addEventListener('focusin', onFocusIn);
      carousel.addEventListener('focusout', onFocusOut);
      track.addEventListener('touchstart', onTouchStart, { passive: true });

      startAutoplay();

      carousel._khisaCarouselCleanup = () => {
        stopAutoplay();
        if (prevBtn) prevBtn.removeEventListener('click', onPrev);
        if (nextBtn) nextBtn.removeEventListener('click', onNext);
        carousel.removeEventListener('mouseenter', onMouseEnter);
        carousel.removeEventListener('mouseleave', onMouseLeave);
        carousel.removeEventListener('focusin', onFocusIn);
        carousel.removeEventListener('focusout', onFocusOut);
        track.removeEventListener('touchstart', onTouchStart);
      };
    });
  }

  // --------------------------------------------------------------------------
  // 4. Global Exposure & Initialization
  // --------------------------------------------------------------------------
  window.khisaTheme = khisaTheme;
  window.khisaDrawer = khisaDrawer;
  window.khisaProduct = khisaProduct;

  document.addEventListener('DOMContentLoaded', function () {
    khisaTheme.init();
    khisaProduct.init();
    bindQuickAddButtons();
    initCarousels();
  });

  // Shopify Theme Editor support: re-initialize when sections reload
  document.addEventListener('shopify:section:load', function (event) {
    const sectionId = event.detail.sectionId;
    const sectionType = event.detail.sectionType;

    // Re-initialize theme controllers for static sections
    if (sectionType === 'header' || sectionType === 'announcement-bar') {
      khisaTheme.init(); // Re-bind mobile nav, search modal
    }

    // Re-initialize cart drawer if it reloads
    if (sectionType === 'cart-drawer') {
      khisaDrawer.open();
      // Re-fetch cart to update UI
      fetch('/cart.js')
        .then(res => res.json())
        .then(cart => khisaDrawer.updateDrawerUI(cart));
    }

    // Always re-init product, quick-add, and carousels for any section change
    khisaProduct.init();
    bindQuickAddButtons();
    initCarousels();
  });
})();

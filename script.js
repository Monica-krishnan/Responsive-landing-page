/* ============================================
   NEXORA — RESPONSIVE LANDING PAGE (script.js)
   Modules: Navbar | Testimonial Slider
            Portfolio Upload & Preview (localStorage)
            Contact Form | Newsletter
            Back To Top | Scroll Animations
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================
     1. NAVBAR — Scroll Effect & Active Links
     ========================================== */
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');
  const navItems  = navLinks.querySelectorAll('a');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    updateActiveLink();
    toggleBackToTop();
  });

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  navItems.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  function updateActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 90;
      if (window.scrollY >= sectionTop) current = section.getAttribute('id');
    });
    navItems.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  }


  /* ==========================================
     2. TESTIMONIALS SLIDER
     ========================================== */
  const track     = document.getElementById('testimonial-track');
  const dotsWrap  = document.getElementById('slider-dots');
  const prevBtn   = document.getElementById('prev-btn');
  const nextBtn   = document.getElementById('next-btn');
  const cards     = track ? track.querySelectorAll('.testimonial-card') : [];
  let currentSlide = 0;

  if (cards.length > 0) {
    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.classList.add('dot');
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goToSlide(i));
      dotsWrap.appendChild(dot);
    });

    function goToSlide(index) {
      currentSlide = (index + cards.length) % cards.length;
      track.style.transform = `translateX(-${currentSlide * 100}%)`;
      dotsWrap.querySelectorAll('.dot').forEach((d, i) => {
        d.classList.toggle('active', i === currentSlide);
      });
    }

    prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

    let autoPlay = setInterval(() => goToSlide(currentSlide + 1), 4500);
    track.parentElement.addEventListener('mouseenter', () => clearInterval(autoPlay));
    track.parentElement.addEventListener('mouseleave', () => {
      autoPlay = setInterval(() => goToSlide(currentSlide + 1), 4500);
    });

    let startX = 0;
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) goToSlide(currentSlide + (diff > 0 ? 1 : -1));
    });
  }


  /* ==========================================
     3. PORTFOLIO — Upload, Filter & Preview
     ========================================== */
  const STORAGE_KEY       = 'nexora_projects';
  const portfolioGrid     = document.getElementById('portfolio-grid');
  const filterBtns        = document.querySelectorAll('.filter-btn');

  // Upload Modal Elements
  const uploadModal       = document.getElementById('upload-modal');
  const openUploadBtn     = document.getElementById('open-upload-modal');
  const closeUploadBtn    = document.getElementById('close-upload-modal');
  const uploadForm        = document.getElementById('upload-project-form');
  const projectTitleInput = document.getElementById('project-title');
  const projectCatInput   = document.getElementById('project-category');
  const projectImgInput   = document.getElementById('project-image');
  const projectUrlInput   = document.getElementById('project-url');
  const projectDescInput  = document.getElementById('project-desc');
  const fileLabelText     = document.getElementById('file-label-text');
  const imagePreviewWrap  = document.getElementById('image-preview-wrap');
  const imagePreview      = document.getElementById('image-preview');

  // Preview Modal Elements
  const previewModal      = document.getElementById('preview-modal');
  const closePreviewBtn   = document.getElementById('close-preview-modal');
  const previewCategory   = document.getElementById('preview-category');
  const previewTitle      = document.getElementById('preview-modal-title');
  const previewImg        = document.getElementById('preview-modal-img');
  const previewDesc       = document.getElementById('preview-modal-desc');
  const previewLiveLink   = document.getElementById('preview-live-link');
  const deleteProjectBtn  = document.getElementById('delete-project-btn');

  let activeFilter        = 'all';
  let uploadedImageData   = '';
  let activePreviewId     = null;

  function loadProjects() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveProjects(projects) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
      return true;
    } catch {
      alert('Storage limit reached! Try uploading a smaller image or removing an older project.');
      return false;
    }
  }

  function formatCategory(cat) {
    const labels = { web: 'Web Development', mobile: 'Mobile App', design: 'UI/UX Design' };
    return labels[cat] || cat;
  }

  function renderProjects() {
    if (!portfolioGrid) return;
    const projects = loadProjects();
    const filtered = activeFilter === 'all'
      ? projects
      : projects.filter(p => p.category === activeFilter);

    portfolioGrid.innerHTML = '';

    if (filtered.length === 0) {
      const emptyBox = document.createElement('div');
      emptyBox.className = 'portfolio-empty';
      emptyBox.innerHTML = `
        <i class="fas fa-folder-open"></i>
        <h3>${projects.length === 0 ? 'No Projects Uploaded Yet' : 'No Projects in This Category'}</h3>
        <p>${projects.length === 0
          ? 'Showcase your own real work here. Upload your project screenshot, title, and live link.'
          : 'Try switching categories or upload a new project to this category.'}</p>
        <button type="button" class="btn btn-primary" id="empty-upload-btn">
          <i class="fas fa-plus"></i> Upload Your Project
        </button>
      `;
      portfolioGrid.appendChild(emptyBox);
      emptyBox.querySelector('#empty-upload-btn').addEventListener('click', openUploadModal);
      return;
    }

    filtered.forEach(project => {
      const card = document.createElement('div');
      card.className = 'portfolio-item';
      card.dataset.category = project.category;
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');

      const imgWrap = document.createElement('div');
      imgWrap.className = 'portfolio-img-wrap';
      const img = document.createElement('img');
      img.className = 'portfolio-img';
      img.src = project.image;
      img.alt = project.title;
      imgWrap.appendChild(img);

      const overlay = document.createElement('div');
      overlay.className = 'portfolio-overlay';

      const h4 = document.createElement('h4');
      h4.textContent = project.title;
      const span = document.createElement('span');
      span.textContent = formatCategory(project.category);
      const cta = document.createElement('div');
      cta.className = 'portfolio-cta';
      cta.innerHTML = '<i class="fas fa-eye"></i> Open Project';

      overlay.append(h4, span, cta);
      card.append(imgWrap, overlay);

      card.addEventListener('click', () => openPreviewModal(project));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPreviewModal(project);
        }
      });

      portfolioGrid.appendChild(card);
    });
  }

  // Category filter buttons
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      renderProjects();
    });
  });

  // Open / Close Upload Modal
  function openUploadModal() {
    uploadModal.classList.add('open');
    uploadModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeUploadModal() {
    uploadModal.classList.remove('open');
    uploadModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (openUploadBtn) openUploadBtn.addEventListener('click', openUploadModal);
  if (closeUploadBtn) closeUploadBtn.addEventListener('click', closeUploadModal);
  if (uploadModal) {
    uploadModal.addEventListener('click', e => {
      if (e.target === uploadModal) closeUploadModal();
    });
  }

  // Compress uploaded image via canvas so it fits reliably in localStorage
  function processImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => {
        const img = new Image();
        img.onload = () => {
          const maxWidth = 1000;
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  if (projectImgInput) {
    projectImgInput.addEventListener('change', async () => {
      const file = projectImgInput.files[0];
      const imgError = document.getElementById('project-image-error');
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        imgError.textContent = 'Please select a valid image file (PNG, JPG, WebP).';
        return;
      }

      try {
        uploadedImageData = await processImageFile(file);
        imagePreview.src = uploadedImageData;
        imagePreviewWrap.classList.add('show');
        fileLabelText.textContent = file.name;
        imgError.textContent = '';
      } catch {
        imgError.textContent = 'Could not read image. Please try another file.';
      }
    });
  }

  // Save uploaded project
  if (uploadForm) {
    uploadForm.addEventListener('submit', e => {
      e.preventDefault();
      let isValid = true;

      const titleError = document.getElementById('project-title-error');
      const imgError   = document.getElementById('project-image-error');
      const urlError   = document.getElementById('project-url-error');

      const title = projectTitleInput.value.trim();
      if (!title) {
        titleError.textContent = 'Please enter a project title.';
        isValid = false;
      } else {
        titleError.textContent = '';
      }

      if (!uploadedImageData) {
        imgError.textContent = 'Please upload a screenshot or image for your project.';
        isValid = false;
      } else {
        imgError.textContent = '';
      }

      let rawUrl = projectUrlInput.value.trim();
      if (rawUrl) {
        if (!/^https?:\/\//i.test(rawUrl)) rawUrl = `https://${rawUrl}`;
        try {
          new URL(rawUrl);
          urlError.textContent = '';
        } catch {
          urlError.textContent = 'Please enter a valid URL (e.g., https://example.com).';
          isValid = false;
        }
      } else {
        urlError.textContent = '';
      }

      if (!isValid) return;

      const projects = loadProjects();
      const newProject = {
        id: Date.now().toString(),
        title,
        category: projectCatInput.value,
        image: uploadedImageData,
        url: rawUrl,
        description: projectDescInput.value.trim()
      };

      projects.unshift(newProject);
      if (!saveProjects(projects)) return;

      uploadForm.reset();
      uploadedImageData = '';
      imagePreviewWrap.classList.remove('show');
      fileLabelText.textContent = 'Click to choose an image (PNG, JPG, WebP)';
      closeUploadModal();
      renderProjects();
    });
  }

  // Open / Close Preview Modal
  function openPreviewModal(project) {
    activePreviewId = project.id;
    previewCategory.textContent = formatCategory(project.category);
    previewTitle.textContent = project.title;
    previewImg.src = project.image;
    previewImg.alt = project.title;
    previewDesc.textContent = project.description || 'No description provided for this project.';

    if (project.url) {
      previewLiveLink.href = project.url;
      previewLiveLink.style.display = 'inline-flex';
    } else {
      previewLiveLink.style.display = 'none';
    }

    previewModal.classList.add('open');
    previewModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closePreviewModal() {
    previewModal.classList.remove('open');
    previewModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    activePreviewId = null;
  }

  if (closePreviewBtn) closePreviewBtn.addEventListener('click', closePreviewModal);
  if (previewModal) {
    previewModal.addEventListener('click', e => {
      if (e.target === previewModal) closePreviewModal();
    });
  }

  if (deleteProjectBtn) {
    deleteProjectBtn.addEventListener('click', () => {
      if (!activePreviewId) return;
      const updated = loadProjects().filter(p => p.id !== activePreviewId);
      saveProjects(updated);
      closePreviewModal();
      renderProjects();
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (uploadModal && uploadModal.classList.contains('open')) closeUploadModal();
      if (previewModal && previewModal.classList.contains('open')) closePreviewModal();
    }
  });

  renderProjects();


  /* ==========================================
     4. CONTACT FORM VALIDATION
     ========================================== */
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      const name = document.getElementById('name');
      const nameError = document.getElementById('name-error');
      if (!name.value.trim() || name.value.trim().length < 2) {
        nameError.textContent = 'Please enter your full name (at least 2 characters).';
        name.style.borderColor = '#EF4444';
        valid = false;
      } else {
        nameError.textContent = '';
        name.style.borderColor = '';
      }

      const email = document.getElementById('email');
      const emailError = document.getElementById('email-error');
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.value.trim())) {
        emailError.textContent = 'Please enter a valid email address.';
        email.style.borderColor = '#EF4444';
        valid = false;
      } else {
        emailError.textContent = '';
        email.style.borderColor = '';
      }

      const message = document.getElementById('message');
      const messageError = document.getElementById('message-error');
      if (!message.value.trim() || message.value.trim().length < 10) {
        messageError.textContent = 'Message must be at least 10 characters long.';
        message.style.borderColor = '#EF4444';
        valid = false;
      } else {
        messageError.textContent = '';
        message.style.borderColor = '';
      }

      if (valid) {
        const submitBtn = contactForm.querySelector('[type="submit"]');
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;

        setTimeout(() => {
          contactForm.reset();
          submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
          submitBtn.disabled = false;
          formSuccess.classList.add('show');
          setTimeout(() => formSuccess.classList.remove('show'), 5000);
        }, 1200);
      }
    });

    ['name', 'email', 'message'].forEach(id => {
      const el = document.getElementById(id);
      el.addEventListener('blur', () => {
        if (el.value.trim()) el.style.borderColor = '';
      });
    });
  }


  /* ==========================================
     5. FOOTER NEWSLETTER
     ========================================== */
  const newsletterBtn   = document.getElementById('newsletter-btn');
  const newsletterEmail = document.getElementById('newsletter-email');
  const newsletterMsg   = document.getElementById('newsletter-msg');

  if (newsletterBtn && newsletterEmail && newsletterMsg) {
    newsletterBtn.addEventListener('click', () => {
      const val = newsletterEmail.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        newsletterMsg.style.color = '#FCA5A5';
        newsletterMsg.textContent = 'Please enter a valid email address.';
        return;
      }
      newsletterMsg.style.color = '#38BDF8';
      newsletterMsg.textContent = 'Subscribed! Thank you for joining NEXORA.';
      newsletterEmail.value = '';
    });
  }


  /* ==========================================
     6. BACK TO TOP BUTTON
     ========================================== */
  const backToTop = document.getElementById('back-to-top');

  function toggleBackToTop() {
    backToTop.classList.toggle('show', window.scrollY > 400);
  }

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });


  /* ==========================================
     7. SCROLL REVEAL ANIMATIONS
     ========================================== */
  const revealEls = document.querySelectorAll(
    '.card, .about-box, .feature-item, .pricing-card, .testimonial-card, .section-header, .about-text, .features-text'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = 'opacity 0.55s ease, transform 0.55s ease';
    observer.observe(el);
  });


  /* ==========================================
     8. SMOOTH CLOSE OVERLAY — click outside nav
     ========================================== */
  document.addEventListener('click', (e) => {
    if (
      navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    }
  });

});

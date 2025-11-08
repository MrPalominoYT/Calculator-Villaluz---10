class CustomFooter extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        footer {
          background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
          color: white;
          padding: 2rem;
          text-align: center;
          margin-top: 2rem;
        }
        .footer-content {
          max-width: 1200px;
          margin: 0 auto;
        }
        .footer-links {
          display: flex;
          justify-content: center;
          gap: 1.5rem;
          margin-bottom: 1rem;
        }
        .footer-links a {
          color: white;
          text-decoration: none;
          transition: opacity 0.2s;
        }
        .footer-links a:hover {
          opacity: 0.8;
          text-decoration: underline;
        }
        .copyright {
          opacity: 0.8;
          font-size: 0.875rem;
        }
      </style>
      <footer>
        <div class="footer-content">
        
          <p class="copyright">&copy; ${new Date().getFullYear()} Made by Enzo Gabriel D. VIllaluz.</p>
        </div>
      </footer>
    `;
  }
}
customElements.define('custom-footer', CustomFooter);
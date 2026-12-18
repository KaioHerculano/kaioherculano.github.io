// Marca que o JS está ativo: apenas então o CSS esconde os elementos
// de reveal antes da animação (sem JS, o conteúdo permanece visível).
document.documentElement.classList.add('js');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Função para inicializar o menu de navegação móvel (hambúrguer)
function initMobileMenu() {
    const hamburger = document.querySelector(".navbar__hamburger");
    const navMenu = document.querySelector(".navbar__menu");

    if (!hamburger || !navMenu) return;

    const closeMenu = () => {
        hamburger.classList.remove("active");
        navMenu.classList.remove("active");
        hamburger.setAttribute("aria-expanded", "false");
        hamburger.setAttribute("aria-label", "Abrir menu");
    };

    hamburger.addEventListener("click", () => {
        const isActive = hamburger.classList.toggle("active");
        navMenu.classList.toggle("active", isActive);
        hamburger.setAttribute("aria-expanded", isActive);
        hamburger.setAttribute("aria-label", isActive ? "Fechar menu" : "Abrir menu");
    });

    document.querySelectorAll(".navbar__link").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeMenu();
    });

    window.matchMedia("(min-width: 769px)").addEventListener("change", (event) => {
        if (event.matches) closeMenu();
    });
}

// Esconde a navbar ao rolar para baixo e mostra ao rolar para cima (mobile)
function initHideNavbar() {
    const navbar = document.querySelector(".navbar");
    const navMenu = document.querySelector(".navbar__menu");
    if (!navbar) return;

    const mobileQuery = window.matchMedia("(max-width: 1023px)");
    let lastY = window.scrollY;

    window.addEventListener("scroll", () => {
        if (!mobileQuery.matches) {
            navbar.classList.remove("navbar--hidden");
            lastY = window.scrollY;
            return;
        }
        // Menu mobile aberto: nunca esconder
        if (navMenu && navMenu.classList.contains("active")) {
            navbar.classList.remove("navbar--hidden");
            lastY = window.scrollY;
            return;
        }
        const y = window.scrollY;
        if (y > 120 && y > lastY + 5) {
            navbar.classList.add("navbar--hidden");
        } else if (y < lastY - 5 || y <= 120) {
            navbar.classList.remove("navbar--hidden");
        }
        lastY = y;
    }, { passive: true });
}

// Função para inicializar o efeito de digitação dinâmico
function initTypewriter() {
    const typewriterElement = document.querySelector(".typewriter");
    if (!typewriterElement) return;

    const words = ["Kaio Herculano,", "Desenvolvedor Backend,", "Python & Django,"];

    // Com movimento reduzido, exibe apenas o nome, sem animação
    if (prefersReducedMotion.matches) {
        typewriterElement.textContent = words[0];
        return;
    }

    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function type() {
        const currentWord = words[wordIndex];
        const speed = isDeleting ? 75 : 150;

        typewriterElement.textContent = currentWord.substring(0, charIndex);

        if (isDeleting) {
            charIndex--;
        } else {
            charIndex++;
        }

        if (!isDeleting && charIndex === currentWord.length) {
            setTimeout(() => isDeleting = true, 2000);
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
        }

        setTimeout(type, speed);
    }

    type();
}

// Função para inicializar as animações de rolagem
function initScrollReveal() {
    const revealElements = document.querySelectorAll(".reveal");
    if (revealElements.length === 0) return;

    if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
        revealElements.forEach(element => element.classList.add("visible"));
        return;
    }

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.02
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });
}

// Botão de copiar o código da vitrine
function initCopyCode() {
    const button = document.querySelector(".code-window__copy");
    const target = button ? document.getElementById(button.dataset.copyTarget) : null;
    if (!button || !target) return;

    const label = button.querySelector("span");

    const copyText = async (text) => {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return;
        }
        // Fallback para contextos sem a Clipboard API (ex.: abrir o arquivo localmente)
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand("copy");
        textarea.remove();
        if (!ok) throw new Error("copy failed");
    };

    button.addEventListener("click", async () => {
        try {
            await copyText(target.innerText.trim());
            button.classList.add("copied");
            if (label) label.textContent = "Copiado!";
            setTimeout(() => {
                button.classList.remove("copied");
                if (label) label.textContent = "Copiar";
            }, 2000);
        } catch (error) {
            if (label) label.textContent = "Erro";
        }
    });
}

// Destaca o link da seção atual na navegação e no explorer
function initActiveNav() {
    const links = document.querySelectorAll(".navbar__link, .explorer__link");
    if (links.length === 0 || !("IntersectionObserver" in window)) return;

    const byId = new Map();
    links.forEach(link => {
        const id = link.getAttribute("href")?.slice(1);
        if (id) {
            if (!byId.has(id)) byId.set(id, []);
            byId.get(id).push(link);
        }
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            links.forEach(link => {
                link.classList.remove("active");
                link.removeAttribute("aria-current");
            });
            (byId.get(entry.target.id) || []).forEach(link => {
                link.classList.add("active");
                link.setAttribute("aria-current", "true");
            });
        });
    }, { rootMargin: "-40% 0px -55% 0px" });

    byId.forEach((_, id) => {
        const section = document.getElementById(id);
        if (section) observer.observe(section);
    });
}

// Atualiza o ano do copyright automaticamente
function initYear() {
    const yearElement = document.getElementById("year");
    if (yearElement) yearElement.textContent = new Date().getFullYear();
}

// Evento que dispara as funções quando o DOM está pronto
document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initHideNavbar();
    initTypewriter();
    initScrollReveal();
    initCopyCode();
    initActiveNav();
    initYear();
});

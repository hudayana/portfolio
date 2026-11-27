document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // 1. NAVIGASI HORIZONTAL
    // ==========================================

    const container = document.querySelector(".horizontal-scroll-container");
    const panels = Array.from(document.querySelectorAll(".panel"));
    const navLinks = document.querySelectorAll(".nav-link");

    const totalPanels = panels.length;

    let currentPanel = 0;
    let wheelLocked = false;

    function goToPanel(index) {

        if (!container || totalPanels === 0 || !Number.isInteger(index)) {
            return;
        }

        currentPanel = Math.max(0, Math.min(index, totalPanels - 1));

        container.style.transform = `translateX(-${currentPanel * 100}vw)`;

        navLinks.forEach((link, i) => {
            link.classList.toggle("active", i === currentPanel);
        });
    }


    // Scroll menggunakan mouse
    window.addEventListener("wheel", (e) => {

        const target = e.target instanceof Element ? e.target : null;

        // Menghindari konflik scroll pada slider dan input
        if (
            target &&
            (
                target.closest(".slider-wrapper, .project-tabs") ||
                target.closest("input, textarea, select, [contenteditable='true']")
            )
        ) {
            return;
        }

        if (e.deltaY === 0 || totalPanels === 0) return;

        const nextPanel = currentPanel + (e.deltaY > 0 ? 1 : -1);

        if (nextPanel < 0 || nextPanel >= totalPanels) return;

        e.preventDefault();

        if (wheelLocked) return;

        wheelLocked = true;

        goToPanel(nextPanel);

        window.setTimeout(() => {
            wheelLocked = false;
        }, 800);

    }, { passive: false });


    // Navigasi menu
    navLinks.forEach((link, index) => {

        link.addEventListener("click", (e) => {

            e.preventDefault();

            goToPanel(index);

        });

    });


    // Tombol Hubungi Saya
    document.querySelectorAll(".btn-nav").forEach((btn) => {

        btn.addEventListener("click", (e) => {

            e.preventDefault();

            const target = Number.parseInt(
                btn.getAttribute("data-target"),
                10
            );

            goToPanel(target);

        });

    });


    goToPanel(0);



    // ==========================================
    // 2. TAB SWITCHING
    // PROJECTS DAN TECH STACK
    // ==========================================

    const tabBtns = Array.from(
        document.querySelectorAll(".tab-btn")
    );

    const tabPanes = document.querySelectorAll(".tab-pane");


    tabBtns.forEach((btn) => {

        btn.addEventListener("click", () => {

            const targetTabId = btn.getAttribute("data-tab");

            const targetPane = targetTabId
                ? document.getElementById(targetTabId)
                : null;

            if (
                !targetPane ||
                !targetPane.classList.contains("tab-pane")
            ) {
                return;
            }


            // Aktifkan tombol
            tabBtns.forEach((tabBtn) => {

                tabBtn.classList.toggle(
                    "active",
                    tabBtn === btn
                );

            });


            // Aktifkan konten
            tabPanes.forEach((pane) => {

                pane.classList.toggle(
                    "active",
                    pane === targetPane
                );

            });

        });

    });



    // ==========================================
    // 3. SLIDER
    // PROJECTS DAN TECH STACK
    // ==========================================

    const sliderStates = {};


    document.querySelectorAll(".slider-wrapper").forEach((wrapper) => {

        const type = wrapper.getAttribute("data-slider");

        const track = wrapper.querySelector(".slider-track");

        if (type && track) {

            sliderStates[type] = {
                index: 0,
                total: track.children.length
            };

        }

    });


    function updateSlider(type, direction) {

        const state = sliderStates[type];

        const track = document.getElementById(`track-${type}`);


        if (
            !state ||
            !track ||
            state.total === 0
        ) {
            return;
        }


        // Perpindahan slider
        if (direction === "next") {

            state.index = (state.index + 1) % state.total;

        } else {

            state.index = (state.index - 1 + state.total) % state.total;

        }


        // SLIDER PROJECTS
        if (type === "projects") {

            track.style.transform =
                `translateX(-${state.index * 100}%)`;

            track.querySelectorAll(".card").forEach((card) => {

                card.classList.remove("shake-active");

            });

            setTimeout(() => {

                const activeCard = track.children[state.index];

                if (activeCard) {

                    activeCard.classList.add("shake-active");

                }

            }, 50);

        }


        // SLIDER TECH STACK
        else if (type === "techstack") {

            track.querySelectorAll(".card").forEach((card) => {

                card.classList.remove("active-card");

            });

            const activeCard = track.children[state.index];

            if (activeCard) {

                activeCard.classList.add("active-card");

            }

        }

    }


    // Tombol slider
    document.querySelectorAll(".nav-prev, .nav-next").forEach((btn) => {

        btn.addEventListener("click", (e) => {

            e.stopPropagation();

            const type = btn.getAttribute("data-target");

            const direction = btn.classList.contains("nav-next")
                ? "next"
                : "prev";

            updateSlider(type, direction);

        });

    });



    // ==========================================
    // 4. MUSIC PLAYER
    // PLAYLIST 4 LAGU
    // ==========================================

    const audio = document.getElementById("bgMusic");

    const playBtn = document.getElementById("playBtn");

    const playIcon = document.getElementById("playIcon");

    const prevBtn = document.getElementById("prevBtn");

    const nextBtn = document.getElementById("nextBtn");

    const musicPlayer = document.querySelector(".music-player");

    const musicTitle = document.getElementById("musicTitle");


    // DAFTAR LAGU
    const playlist = [

        {
            title: "Gone Gone Gone - Artis A",
            src: "assets/lagu1.mp3"
        },

        {
            title: "Lagu Kedua - Artis B",
            src: "assets/lagu2.mp3"
        },

        {
            title: "Beauty and a Beat - Artis C",
            src: "assets/lagu3.mp3"
        },

        {
            title: "Blank Space - Artis D",
            src: "assets/lagu4.mp3"
        }

    ];


    let songIndex = 0;


    // Memuat lagu
    function loadSong(index) {

        if (!audio || playlist.length === 0) {
            return false;
        }

        songIndex = (
            (index % playlist.length) + playlist.length
        ) % playlist.length;

        audio.src = playlist[songIndex].src;

        if (musicTitle) {

            musicTitle.textContent = playlist[songIndex].title;

        }

        return true;

    }


    // Status pemutaran
    function setPlaybackState(isPlaying) {

        if (playIcon) {

            playIcon.classList.toggle("fa-play", !isPlaying);

            playIcon.classList.toggle("fa-pause", isPlaying);

        }

        if (musicPlayer) {

            musicPlayer.classList.toggle("playing", isPlaying);

        }

    }


    // Memutar lagu
    async function playCurrentSong() {

        if (!audio) return;

        try {

            await audio.play();

            setPlaybackState(true);

        } catch (error) {

            setPlaybackState(false);

            console.error("Gagal memutar lagu:", error);

            alert(
                "Gagal memutar lagu. Pastikan file audio dapat diakses dan formatnya didukung browser."
            );

        }

    }


    // Mengganti lagu
    function changeSong(direction, shouldPlay) {

        if (!audio) return;

        const resumePlayback = shouldPlay === undefined
            ? !audio.paused
            : shouldPlay;

        if (!loadSong(songIndex + direction)) return;

        if (resumePlayback) {

            playCurrentSong();

        } else {

            setPlaybackState(false);

        }

    }


    // Memuat lagu pertama
    loadSong(songIndex);


    // Tombol Play / Pause
    if (playBtn && audio) {

        playBtn.addEventListener("click", () => {

            if (audio.paused) {

                playCurrentSong();

            } else {

                audio.pause();

                setPlaybackState(false);

            }

        });

    }


    // Tombol Previous
    if (prevBtn) {

        prevBtn.addEventListener("click", () => {

            changeSong(-1);

        });

    }


    // Tombol Next
    if (nextBtn) {

        nextBtn.addEventListener("click", () => {

            changeSong(1);

        });

    }


    // Event audio
    if (audio) {

        audio.addEventListener("play", () => {

            setPlaybackState(true);

        });


        audio.addEventListener("pause", () => {

            setPlaybackState(false);

        });


        // Otomatis memainkan lagu berikutnya
        audio.addEventListener("ended", () => {

            changeSong(1, true);

        });

    }


});

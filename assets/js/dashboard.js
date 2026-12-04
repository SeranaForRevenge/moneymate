// ==================== DASHBOARD FULL LOGIC ====================

document.addEventListener("DOMContentLoaded", () => {
  // ========== DOM ELEMENTS ==========
  const sidebar = document.getElementById("sidebar");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const sidebarOverlay = document.getElementById("sidebarOverlay");
  const btnMenu = document.getElementById("btnMenu");
  const mainContent = document.getElementById("mainContent");
  const pageTitle = document.getElementById("pageTitle");
  const pageContent = document.getElementById("pageContent");
  const modalOverlay = document.getElementById("modalOverlay");

  // ========== SIDEBAR TOGGLE (Desktop) ==========
  sidebarToggle.addEventListener("click", () => {
    if (window.innerWidth > 768) {
      sidebar.classList.toggle("collapsed");
      mainContent.classList.toggle("expanded");
      localStorage.setItem(
        "sidebarCollapsed",
        sidebar.classList.contains("collapsed")
      );
    }
  });

  // ========== SIDEBAR TOGGLE (Mobile) ==========
  btnMenu.addEventListener("click", () => {
    sidebar.classList.toggle("open");
    sidebarOverlay.classList.toggle("show");
  });

  sidebarOverlay.addEventListener("click", () => {
    sidebar.classList.remove("open");
    sidebarOverlay.classList.remove("show");
  });

  // Load sidebar state
  if (
    localStorage.getItem("sidebarCollapsed") === "true" &&
    window.innerWidth > 768
  ) {
    sidebar.classList.add("collapsed");
    mainContent.classList.add("expanded");
  }

  // ========== NAVIGATION ==========
  const navItems = document.querySelectorAll(".nav-item[data-page]");
  const pages = document.querySelectorAll(".page");

  const pageTitles = {
    dashboard: "Dashboard",
    transaksi: "Transaksi",
    dompet: "Dompet",
    target: "Target Tabungan",
    laporan: "Laporan",
    notifikasi: "Notifikasi",
  };

  navItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const page = item.getAttribute("data-page");
      navigateTo(page);

      // Close mobile sidebar
      if (window.innerWidth <= 768) {
        sidebar.classList.remove("open");
        sidebarOverlay.classList.remove("show");
      }
    });
  });

  // Link "Lihat Semua" di dashboard
  document.querySelectorAll("[data-nav]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo(link.getAttribute("data-nav"));
    });
  });

  function navigateTo(page) {
    // Update active nav
    navItems.forEach((nav) => nav.classList.remove("active"));
    const activeNav = document.querySelector(`[data-page="${page}"]`);
    if (activeNav) activeNav.classList.add("active");

    // Update page title
    pageTitle.textContent = pageTitles[page] || page;

    // Show correct page
    pages.forEach((p) => p.classList.remove("active"));
    const targetPage = document.getElementById(page + "Page");
    if (targetPage) targetPage.classList.add("active");

    // Refresh page data
    refreshPageData(page);
  }

  function refreshPageData(page) {
    switch (page) {
      case "dashboard":
        updateDashboard();
        break;
      case "transaksi":
        updateTransaksiTable();
        break;
      case "dompet":
        updateDompetGrid();
        break;
      case "target":
        updateTargetGrid();
        break;
      case "laporan":
        updateLaporan();
        break;
      case "notifikasi":
        updateNotifikasi();
        break;
    }
  }

  // ========== UPDATE DASHBOARD ==========
  function updateDashboard() {
    const totalPemasukan = getTotalPemasukan();
    const totalPengeluaran = getTotalPengeluaran();
    const saldo = totalPemasukan - totalPengeluaran;
    const { total, tercapai } = getTargetProgress();

    document.getElementById("totalPemasukan").textContent =
      formatRupiah(totalPemasukan);
    document.getElementById("totalPengeluaran").textContent =
      formatRupiah(totalPengeluaran);
    document.getElementById("saldoDompet").textContent = formatRupiah(saldo);
    document.getElementById(
      "targetTercapai"
    ).textContent = `${tercapai}/${total}`;

    // Recent transactions
    const recentList = document.getElementById("recentTransactions");
    const recent = [...AppState.transaksi].reverse().slice(0, 5);

    recentList.innerHTML = recent
      .map(
        (t) => `
          <div class="transaction-item ${
            t.tipe === "Pemasukan" ? "income" : "expense"
          }">
              <div class="transaction-icon">
                  <i class="fa-solid fa-circle-${
                    t.tipe === "Pemasukan" ? "arrow-down" : "arrow-up"
                  }"></i>
              </div>
              <div class="transaction-info">
                  <p class="transaction-title">${t.judul}</p>
                  <p class="transaction-desc">${t.deskripsi || t.kategori}</p>
                  <p class="transaction-meta">${formatTanggal(t.tanggal)} · ${
          t.dompet
        }</p>
              </div>
              <div class="transaction-amount ${
                t.tipe === "Pemasukan" ? "income" : "expense"
              }">
                  ${t.tipe === "Pemasukan" ? "+" : "-"}${formatRupiah(t.jumlah)}
              </div>
          </div>
      `
      )
      .join("");
  }

  // ========== UPDATE TRANSAKSI TABLE ==========
  function updateTransaksiTable(filterTipe = "semua") {
    const tbody = document.getElementById("transaksiTableBody");
    let data = [...AppState.transaksi].reverse();

    if (filterTipe !== "semua") {
      data = data.filter((t) => t.tipe === filterTipe);
    }

    tbody.innerHTML = data
      .map(
        (t) => `
          <tr>
              <td>${formatTanggal(t.tanggal)}</td>
              <td><strong>${t.judul}</strong></td>
              <td>${t.kategori}</td>
              <td>${t.dompet}</td>
              <td><span class="badge-tipe ${t.tipe.toLowerCase()}">${
          t.tipe
        }</span></td>
              <td class="${
                t.tipe === "Pemasukan"
                  ? "transaction-amount income"
                  : "transaction-amount expense"
              }">
                  ${t.tipe === "Pemasukan" ? "+" : "-"}${formatRupiah(t.jumlah)}
              </td>
              <td>
                  <button class="btn-delete" onclick="hapusTransaksi(${
                    t.id
                  })" title="Hapus">
                      <i class="fa-solid fa-trash"></i>
                  </button>
              </td>
          </tr>
      `
      )
      .join("");

    if (data.length === 0) {
      tbody.innerHTML = `
              <tr>
                  <td colspan="7" style="text-align: center; padding: 40px; color: var(--gray-400);">
                      <i class="fa-solid fa-inbox" style="font-size: 40px; display: block; margin-bottom: 12px;"></i>
                      Belum ada transaksi
                  </td>
              </tr>
          `;
    }
  }

  // Filter transaksi
  const filterTipe = document.getElementById("filterTipe");
  if (filterTipe) {
    filterTipe.addEventListener("change", () => {
      updateTransaksiTable(filterTipe.value);
    });
  }

  // ========== UPDATE DOMPET GRID ==========
  function updateDompetGrid() {
    const grid = document.getElementById("dompetGrid");

    grid.innerHTML = AppState.dompet
      .map(
        (d) => `
          <div class="dompet-card">
              <div class="dompet-card-header">
                  <h3>${d.nama}</h3>
                  <div class="icon">
                      <i class="fa-solid fa-wallet"></i>
                  </div>
              </div>
              <div class="dompet-saldo">${formatRupiah(d.saldo)}</div>
              <div class="dompet-label">Saldo Saat Ini</div>
          </div>
      `
      )
      .join("");

    if (AppState.dompet.length === 0) {
      grid.innerHTML = `
              <div style="text-align: center; padding: 40px; color: var(--gray-400); grid-column: 1 / -1;">
                  <i class="fa-solid fa-wallet" style="font-size: 40px; display: block; margin-bottom: 12px;"></i>
                  Belum ada dompet
              </div>
          `;
    }
  }

  // ========== UPDATE TARGET GRID ==========
  function updateTargetGrid() {
    const grid = document.getElementById("targetGrid");

    grid.innerHTML = AppState.target
      .map((t) => {
        const persen = Math.round((t.terkumpul / t.targetNominal) * 100);
        const deadline = t.deadline
          ? formatTanggal(t.deadline)
          : "Tanpa deadline";

        return `
              <div class="target-card">
                  <div class="target-card-header">
                      <h3>${t.nama}</h3>
                      <span class="target-deadline">
                          <i class="fa-solid fa-calendar"></i> ${deadline}
                      </span>
                  </div>
                  <div class="target-progress">
                      <div class="progress-bar">
                          <div class="progress-fill" style="width: ${Math.min(
                            persen,
                            100
                          )}%;"></div>
                      </div>
                      <div class="progress-info">
                          <span class="progress-terkumpul">${formatRupiah(
                            t.terkumpul
                          )}</span>
                          <span class="progress-persen">${persen}%</span>
                          <span class="progress-target">${formatRupiah(
                            t.targetNominal
                          )}</span>
                      </div>
                  </div>
              </div>
          `;
      })
      .join("");

    if (AppState.target.length === 0) {
      grid.innerHTML = `
              <div style="text-align: center; padding: 40px; color: var(--gray-400); grid-column: 1 / -1;">
                  <i class="fa-solid fa-bullseye" style="font-size: 40px; display: block; margin-bottom: 12px;"></i>
                  Belum ada target tabungan
              </div>
          `;
    }
  }

  // ========== UPDATE LAPORAN ==========
  function updateLaporan() {
    const totalPemasukan = getTotalPemasukan();
    const totalPengeluaran = getTotalPengeluaran();

    document.getElementById("laporanPemasukan").textContent =
      formatRupiah(totalPemasukan);
    document.getElementById("laporanPengeluaran").textContent =
      formatRupiah(totalPengeluaran);
    document.getElementById("laporanSaldo").textContent = formatRupiah(
      totalPemasukan - totalPengeluaran
    );
  }

  // ========== UPDATE NOTIFIKASI ==========
  function updateNotifikasi() {
    const notifCount = AppState.notifikasi.filter((n) => !n.dibaca).length;
    const badge = document.getElementById("notifBadge");
    const count = document.getElementById("notifCount");

    if (badge) badge.textContent = notifCount;
    if (count) count.textContent = notifCount;
    if (notifCount === 0) {
      if (badge) badge.style.display = "none";
      if (count) count.style.display = "none";
    } else {
      if (badge) badge.style.display = "inline";
      if (count) count.style.display = "flex";
    }
  }

  // ========== MODAL LOGIC ==========
  window.openModal = function (type) {
    const modalTransaksi = document.getElementById("modalTransaksi");
    const modalDompet = document.getElementById("modalDompet");
    const modalTarget = document.getElementById("modalTarget");
    const modalTitle = document.getElementById("modalTitle");
    const formTipe = document.getElementById("formTipe");
    const formKategori = document.getElementById("formKategori");

    // Hide all modals
    [modalTransaksi, modalDompet, modalTarget].forEach(
      (m) => (m.style.display = "none")
    );

    if (type === "pemasukan" || type === "pengeluaran") {
      modalTransaksi.style.display = "block";
      modalTitle.textContent =
        type === "pemasukan" ? "Tambah Pemasukan" : "Tambah Pengeluaran";
      formTipe.value = type === "pemasukan" ? "Pemasukan" : "Pengeluaran";

      // Populate kategori
      const tipe = type === "pemasukan" ? "Pemasukan" : "Pengeluaran";
      formKategori.innerHTML =
        '<option value="">Pilih Kategori</option>' +
        AppState.kategori[tipe]
          .map((k) => `<option value="${k.nama}">${k.nama}</option>`)
          .join("");

      // Populate dompet
      const formDompet = document.getElementById("formDompet");
      formDompet.innerHTML =
        '<option value="">Pilih Dompet</option>' +
        AppState.dompet
          .map(
            (d) =>
              `<option value="${d.nama}">${d.nama} (${formatRupiah(
                d.saldo
              )})</option>`
          )
          .join("");

      // Set tanggal hari ini
      document.getElementById("formTanggal").value = new Date()
        .toISOString()
        .split("T")[0];
    } else if (type === "dompet") {
      modalDompet.style.display = "block";
    } else if (type === "target") {
      modalTarget.style.display = "block";
    }

    modalOverlay.classList.add("show");
    document.body.style.overflow = "hidden";
  };

  window.closeModal = function () {
    modalOverlay.classList.remove("show");
    document.body.style.overflow = "";

    // Reset forms
    document.querySelectorAll(".modal-form").forEach((f) => f.reset());
  };

  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) {
      closeModal();
    }
  });

  // ========== FORM SUBMISSIONS ==========

  // Transaksi Form
  document
    .getElementById("formTransaksi")
    .addEventListener("submit", function (e) {
      e.preventDefault();

      const transaksi = {
        id: nextTransaksiId++,
        tipe: document.getElementById("formTipe").value,
        judul: document.getElementById("formJudul").value,
        jumlah: parseInt(document.getElementById("formJumlah").value),
        kategori: document.getElementById("formKategori").value,
        dompet: document.getElementById("formDompet").value,
        deskripsi: document.getElementById("formDeskripsi").value,
        tanggal: document.getElementById("formTanggal").value,
      };

      AppState.transaksi.push(transaksi);
      updateSaldoDompet(transaksi.dompet, transaksi.jumlah, transaksi.tipe);

      closeModal();
      showToast("Transaksi berhasil ditambahkan!", "success");
      refreshAllPages();
    });

  // Dompet Form
  document
    .getElementById("formDompet")
    .addEventListener("submit", function (e) {
      e.preventDefault();

      const dompet = {
        id: nextDompetId++,
        nama: document.getElementById("formNamaDompet").value,
        saldo: parseInt(document.getElementById("formSaldoAwal").value) || 0,
      };

      AppState.dompet.push(dompet);

      closeModal();
      showToast("Dompet berhasil ditambahkan!", "success");
      refreshAllPages();
    });

  // Target Form
  document
    .getElementById("formTarget")
    .addEventListener("submit", function (e) {
      e.preventDefault();

      const target = {
        id: nextTargetId++,
        nama: document.getElementById("formNamaTarget").value,
        targetNominal: parseInt(
          document.getElementById("formNominalTarget").value
        ),
        terkumpul: 0,
        deadline: document.getElementById("formDeadline").value,
      };

      AppState.target.push(target);

      closeModal();
      showToast("Target tabungan berhasil dibuat!", "success");
      refreshAllPages();
    });

  // ========== HAPUS TRANSAKSI ==========
  window.hapusTransaksi = function (id) {
    if (confirm("Apakah Anda yakin ingin menghapus transaksi ini?")) {
      const index = AppState.transaksi.findIndex((t) => t.id === id);
      if (index !== -1) {
        const t = AppState.transaksi[index];
        // Reverse saldo
        updateSaldoDompet(
          t.dompet,
          t.jumlah,
          t.tipe === "Pemasukan" ? "Pengeluaran" : "Pemasukan"
        );
        AppState.transaksi.splice(index, 1);
        showToast("Transaksi berhasil dihapus!", "success");
        refreshAllPages();
      }
    }
  };

  // ========== TOAST ==========
  function showToast(message, type) {
    const toast = document.getElementById("toast");
    const toastMessage = document.getElementById("toastMessage");
    const icon = toast.querySelector("i");

    toastMessage.textContent = message;
    toast.className = "toast " + type;

    if (type === "success") {
      icon.className = "fa-solid fa-circle-check";
    } else {
      icon.className = "fa-solid fa-circle-exclamation";
    }

    toast.classList.add("show");

    setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }

  // ========== REFRESH ALL ==========
  function refreshAllPages() {
    updateDashboard();
    updateTransaksiTable();
    updateDompetGrid();
    updateTargetGrid();
    updateLaporan();
    updateNotifikasi();
  }

  // ========== NOTIFICATION BUTTON ==========
  document.getElementById("btnNotification").addEventListener("click", () => {
    navigateTo("notifikasi");
  });

  // ========== SEARCH BUTTON ==========
  document.getElementById("btnSearch").addEventListener("click", () => {
    showToast("Fitur pencarian akan segera hadir!", "success");
  });

  // ========== USER PROFILE ==========
  document.getElementById("userProfile").addEventListener("click", () => {
    showToast(`Login sebagai ${AppState.user.nama}`, "success");
  });

  // ========== KEYBOARD SHORTCUT ==========
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
    }

    // Ctrl+N untuk transaksi baru
    if (e.ctrlKey && e.key === "n") {
      e.preventDefault();
      openModal("pengeluaran");
    }

    // Ctrl+P untuk pemasukan baru
    if (e.ctrlKey && e.key === "p") {
      e.preventDefault();
      openModal("pemasukan");
    }
  });

  // ========== INITIAL LOAD ==========
  updateDashboard();
  updateNotifikasi();

  console.log("💰 MoneyMate Dashboard siap!");
  console.log("📊 Total Transaksi:", AppState.transaksi.length);
  console.log("👛 Total Dompet:", AppState.dompet.length);
  console.log("🎯 Total Target:", AppState.target.length);
});

// Handle window resize
window.addEventListener("resize", () => {
  const sidebar = document.getElementById("sidebar");
  const sidebarOverlay = document.getElementById("sidebarOverlay");
  const mainContent = document.getElementById("mainContent");

  if (window.innerWidth > 768) {
    sidebarOverlay.classList.remove("show");
    sidebar.classList.remove("open");

    const isCollapsed = localStorage.getItem("sidebarCollapsed") === "true";
    if (isCollapsed) {
      sidebar.classList.add("collapsed");
      mainContent.classList.add("expanded");
    }
  }
});

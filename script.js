// DTO Data Anime (Sekarang menggunakan 'let' agar bisa diganti oleh Excel)
let animeData = [
    { name: "Fullmetal Alchemist: Brotherhood", rating: 9.1, popularity: 95, episode: 64, genre: 5, year: 2009 },
    { name: "Attack on Titan", rating: 9.0, popularity: 98, episode: 75, genre: 5, year: 2013 },
    { name: "Steins;Gate", rating: 9.1, popularity: 90, episode: 24, genre: 4, year: 2011 },
    { name: "Death Note", rating: 8.6, popularity: 99, episode: 37, genre: 5, year: 2006 },
    { name: "Hunter x Hunter", rating: 9.0, popularity: 92, episode: 148, genre: 4, year: 2011 },
    { name: "Demon Slayer", rating: 8.5, popularity: 96, episode: 26, genre: 4, year: 2019 },
    { name: "Jujutsu Kaisen", rating: 8.7, popularity: 95, episode: 24, genre: 5, year: 2020 },
    { name: "Naruto", rating: 7.9, popularity: 97, episode: 220, genre: 3, year: 2002 },
    { name: "One Punch Man", rating: 8.5, popularity: 94, episode: 12, genre: 4, year: 2015 },
    { name: "My Hero Academia", rating: 7.9, popularity: 93, episode: 113, genre: 3, year: 2016 },
    { name: "Spy x Family", rating: 8.6, popularity: 88, episode: 25, genre: 5, year: 2022 },
    { name: "Violet Evergarden", rating: 8.6, popularity: 85, episode: 13, genre: 4, year: 2018 }
];

// Konfigurasi Kriteria (True = Benefit, False = Cost)
const criteriaIsBenefit = {
    rating: true,
    popularity: true,
    episode: false,  // Cost: Lebih sedikit episode dianggap lebih praktis
    genre: true,
    year: true      // Benefit: Anime lebih baru bernilai lebih tinggi
};

// Render tidak lagi diperlukan karena tabel alternatif dihapus
// document.addEventListener("DOMContentLoaded", () => {
    // renderDataTable();
// });

function resetWeights() {
    document.getElementById('wRating').value = 5;
    document.getElementById('wPopularity').value = 4;
    document.getElementById('wEpisode').value = 3;
    document.getElementById('wGenre').value = 4;
    document.getElementById('wYear').value = 2;
    
    document.getElementById('resultCard').style.display = 'none';
}

function calculateTopsis() {
    // 1. Ambil input bobot kriteria
    const weights = {
        rating: parseFloat(document.getElementById('wRating').value),
        popularity: parseFloat(document.getElementById('wPopularity').value),
        episode: parseFloat(document.getElementById('wEpisode').value),
        genre: parseFloat(document.getElementById('wGenre').value),
        year: parseFloat(document.getElementById('wYear').value)
    };
    
    const criteriaKeys = Object.keys(weights);

    // 2. Hitung pembagi normalisasi matriks (Akar kuadrat jumlah kuadrat elemen)
    let dividers = {};
    criteriaKeys.forEach(key => {
        let sumSquared = animeData.reduce((acc, anime) => acc + Math.pow(anime[key], 2), 0);
        dividers[key] = Math.sqrt(sumSquared);
    });

    // 3. Matriks Keputusan Ternormalisasi & Ternormalisasi Terbobot (Y)
    let weightedNormalizedData = animeData.map(anime => {
        let normAnime = { original: anime };
        criteriaKeys.forEach(key => {
            let normalizedValue = anime[key] / dividers[key];
            normAnime[key] = normalizedValue * weights[key]; 
        });
        return normAnime;
    });

    // 4. Cari Solusi Ideal Positif (A+) dan Solusi Ideal Negatif (A-)
    let idealPositive = {};
    let idealNegative = {};

    criteriaKeys.forEach(key => {
        let values = weightedNormalizedData.map(anime => anime[key]);
        const maxVal = Math.max(...values);
        const minVal = Math.min(...values);

        if (criteriaIsBenefit[key]) {
            idealPositive[key] = maxVal;
            idealNegative[key] = minVal;
        } else {
            idealPositive[key] = minVal;
            idealNegative[key] = maxVal;
        }
    });

    // 5. Hitung Jarak Alternatif ke Solusi Ideal (D+ dan D-)
    // 6. Hitung Nilai Preferensi (V)
    let results = weightedNormalizedData.map(anime => {
        let distPositiveSq = 0;
        let distNegativeSq = 0;

        criteriaKeys.forEach(key => {
            distPositiveSq += Math.pow(anime[key] - idealPositive[key], 2);
            distNegativeSq += Math.pow(anime[key] - idealNegative[key], 2);
        });

        let D_plus = Math.sqrt(distPositiveSq);
        let D_minus = Math.sqrt(distNegativeSq);

        let preference = D_minus / (D_minus + D_plus);

        return {
            original: anime.original,
            preference: preference
        };
    });

    // 7. Perankingan berdasarkan nilai preferensi terbesar
    results.sort((a, b) => b.preference - a.preference);

    // Tampilkan hasil ke UI
    renderResults(results);
}

function renderResults(results) {
    const resultCard = document.getElementById('resultCard');
    const resultBody = document.getElementById('resultBody');
    
    resultBody.innerHTML = '';
    
    results.forEach((anime, index) => {
        const rank = index + 1;
        let rowClass = `animate-row`;
        let rankTrophy = `#${rank}`;
        
        if (rank === 1) { 
            rowClass += ' rank-1'; 
            rankTrophy = `🥇 ${rank}`; 
        } else if (rank === 2) { 
            rowClass += ' rank-2'; 
            rankTrophy = `🥈 ${rank}`; 
        } else if (rank === 3) { 
            rowClass += ' rank-3'; 
            rankTrophy = `🥉 ${rank}`; 
        }

        // Delay animasi baris bertahap
        const animDelay = (index * 0.05) + 's';

        resultBody.innerHTML += `
            <tr class="${rowClass}" style="animation-delay: ${animDelay}">
                <td class="rank-text">${rankTrophy}</td>
                <td style="font-weight: 600; color: #f8fafc;">${anime.original.name}</td>
                <td><span class="pref-badge">${anime.preference.toFixed(4)}</span></td>
                <td>${anime.original.rating}</td>
                <td>${anime.original.popularity}</td>
                <td>${anime.original.episode}</td>
                <td>${anime.original.genre}</td>
                <td>${anime.original.year}</td>
            </tr>
        `;
    });

    resultCard.style.display = 'block';
    
    // Smooth scroll ke tabel hasil
    setTimeout(() => {
        resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

// --- Fitur Import Excel & Download Template ---

function downloadTemplate() {
    const wsData = [
        { name: "Contoh Anime 1", rating: 8.5, popularity: 90, episode: 24, genre: 4, year: 2023 },
        { name: "Contoh Anime 2", rating: 9.2, popularity: 95, episode: 12, genre: 5, year: 2024 }
    ];
    const ws = XLSX.utils.json_to_sheet(wsData);
    
    // Auto adjust column widths untuk Excel
    ws['!cols'] = [ { wch: 25 }, { wch: 10 }, { wch: 12 }, { wch: 10 }, { wch: 10 }, { wch: 10 } ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "DataAnime");
    XLSX.writeFile(wb, "Template_Data_Anime.xlsx");
}

function handleExcelUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            
            // Ambil sheet pertama dari file Excel
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            
            // Konversi raw excel menjadi array JSON
            const rawData = XLSX.utils.sheet_to_json(worksheet);
            
            if (rawData.length > 0) {
                // Parsing ke format struktur tabel web
                let processedData = rawData.map(row => ({
                    name: row.name || row.Nama || "Unknown",
                    rating: parseFloat(row.rating || row.Rating) || 0,
                    popularity: parseFloat(row.popularity || row.Popularitas) || 0,
                    episode: parseFloat(row.episode || row.Episode) || 0,
                    genre: parseFloat(row.genre || row.Genre) || 0,
                    year: parseFloat(row.year || row.Tahun) || 0,
                }));

                if (processedData.length > 0) {
                    animeData = processedData; // Timpa data lama
                    
                    // Sembunyikan hasil perhitungan lama (wajib hitung ulang)
                    document.getElementById('resultCard').style.display = 'none';
                    
                    alert(`✅ Berhasil mengimpor ${animeData.length} baris data anime dari Excel! \n\nSilahkan klik Hitung Rekomendasi.`);
                } else {
                    alert("⚠️ Gagal membaca data. Pastikan format kolom sesuai dengan template Excel yang disediakan.");
                }
            } else {
                alert("⚠️ File Excel kosong atau lembar kerja tidak dikenali.");
            }
        } catch (error) {
            console.error("Kesalahan membaca file:", error);
            alert("❌ Terjadi kesalahan saat memproses isi file Excel.");
        }
        
        // Reset element input agar memicu onchange event jika mengupload file yang sama lagi
        event.target.value = "";
    };
    
    // Baca file sbg ArrayBuffer
    reader.readAsArrayBuffer(file);
}

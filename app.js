let photos = [];
let currentPhotoId = null;

// Load photos from localStorage on page load
window.addEventListener('load', () => {
    loadPhotos();
    displayPhotos();
});

function loadPhotos() {
    const stored = localStorage.getItem('familyPhotos');
    if (stored) {
        photos = JSON.parse(stored);
    }
}

function saveToLocalStorage() {
    localStorage.setItem('familyPhotos', JSON.stringify(photos));
}

function addPhotos() {
    const input = document.getElementById('photoInput');
    const files = input.files;

    if (files.length === 0) {
        alert('Please select at least one photo');
        return;
    }

    for (let file of files) {
        const reader = new FileReader();

        reader.onload = function(e) {
            const photo = {
                id: Date.now() + Math.random(),
                src: e.target.result,
                date: new Date().toISOString().split('T')[0],
                tags: [],
                notes: ''
            };

            photos.push(photo);
            saveToLocalStorage();
            displayPhotos();
        };

        reader.readAsDataURL(file);
    }

    input.value = '';
}

function displayPhotos(photosToDisplay = photos) {
    const grid = document.getElementById('photoGrid');
    const countElement = document.getElementById('photoCount');

    grid.innerHTML = '';
    countElement.textContent = `${photosToDisplay.length} photo${photosToDisplay.length !== 1 ? 's' : ''}`;

    photosToDisplay.forEach(photo => {
        const card = document.createElement('div');
        card.className = 'photo-card';
        card.onclick = () => openModal(photo.id);

        const img = document.createElement('img');
        img.src = photo.src;
        img.alt = 'Family photo';

        const info = document.createElement('div');
        info.className = 'photo-info';

        const date = document.createElement('div');
        date.className = 'photo-date';
        date.textContent = photo.date || 'No date';

        const tagsDiv = document.createElement('div');
        tagsDiv.className = 'photo-tags';
        photo.tags.forEach(tag => {
            const tagSpan = document.createElement('span');
            tagSpan.className = 'tag';
            tagSpan.textContent = tag;
            tagsDiv.appendChild(tagSpan);
        });

        const notes = document.createElement('div');
        notes.className = 'photo-notes';
        notes.textContent = photo.notes ? photo.notes.substring(0, 50) + (photo.notes.length > 50 ? '...' : '') : '';

        info.appendChild(date);
        info.appendChild(tagsDiv);
        info.appendChild(notes);

        card.appendChild(img);
        card.appendChild(info);
        grid.appendChild(card);
    });
}

function openModal(photoId) {
    const photo = photos.find(p => p.id === photoId);
    if (!photo) return;

    currentPhotoId = photoId;

    document.getElementById('modalImage').src = photo.src;
    document.getElementById('photoDate').value = photo.date || '';
    document.getElementById('photoTags').value = photo.tags.join(', ');
    document.getElementById('photoNotes').value = photo.notes || '';

    document.getElementById('photoModal').style.display = 'block';
}

function closeModal() {
    document.getElementById('photoModal').style.display = 'none';
    currentPhotoId = null;
}

function savePhotoInfo() {
    if (!currentPhotoId) return;

    const photo = photos.find(p => p.id === currentPhotoId);
    if (!photo) return;

    photo.date = document.getElementById('photoDate').value;

    const tagsInput = document.getElementById('photoTags').value;
    photo.tags = tagsInput
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

    photo.notes = document.getElementById('photoNotes').value;

    saveToLocalStorage();
    displayPhotos();
    closeModal();
}

function deletePhoto() {
    if (!currentPhotoId) return;

    if (confirm('Are you sure you want to delete this photo?')) {
        photos = photos.filter(p => p.id !== currentPhotoId);
        saveToLocalStorage();
        displayPhotos();
        closeModal();
    }
}

function filterPhotos() {
    const filterText = document.getElementById('tagFilter').value.toLowerCase().trim();

    if (!filterText) {
        displayPhotos();
        return;
    }

    const filtered = photos.filter(photo => {
        const matchesTags = photo.tags.some(tag => tag.toLowerCase().includes(filterText));
        const matchesNotes = photo.notes.toLowerCase().includes(filterText);
        const matchesDate = photo.date.includes(filterText);

        return matchesTags || matchesNotes || matchesDate;
    });

    displayPhotos(filtered);
}

function showAllPhotos() {
    document.getElementById('tagFilter').value = '';
    displayPhotos();
}

// Close modal when clicking outside of it
window.onclick = function(event) {
    const modal = document.getElementById('photoModal');
    if (event.target === modal) {
        closeModal();
    }
}

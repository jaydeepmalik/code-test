// Javascript for International News Hub
console.log("Popup script loaded");

function updateTime() {
  const timeElement = document.getElementById('time');
  if (timeElement) {
    const now = new Date();
    timeElement.textContent = now.toLocaleTimeString();
  }
}

// Update time immediately and then every second
updateTime();
setInterval(updateTime, 1000);

function updateQuote() {
    fetch('https://zenquotes.io/api/random')
        .then(response => response.json())
        .then(data => {
            const quoteElement = document.getElementById('quote');
            if (quoteElement) {
                quoteElement.textContent = `"${data[0].q}" - ${data[0].a}`;
            }
        })
        .catch(error => console.error('Error fetching quote:', error));
}

updateQuote();

function fetchNews() {
    // IMPORTANT: Replace with your own NewsAPI.org API key
    const apiKey = 'YOUR_API_KEY_HERE';
    const apiUrl = `https://newsapi.org/v2/top-headlines?language=en&apiKey=${apiKey}`;

    fetch(apiUrl)
        .then(response => response.json())
        .then(data => {
            const newsList = document.getElementById('news-list');
            if (newsList) {
                newsList.innerHTML = ''; // Clear old news
                if (data.articles) {
                    data.articles.forEach(article => {
                        const listItem = document.createElement('li');
                        const link = document.createElement('a');
                        link.href = article.url;
                        link.textContent = article.title;
                        link.target = '_blank'; // Open in new tab
                        listItem.appendChild(link);
                        newsList.appendChild(listItem);
                    });
                } else {
                    newsList.innerHTML = '<li>Could not fetch news. Please check your API key.</li>';
                }
            }
        })
        .catch(error => {
            console.error('Error fetching news:', error);
            const newsList = document.getElementById('news-list');
            if (newsList) {
                newsList.innerHTML = '<li>Error fetching news.</li>';
            }
        });
}

fetchNews();

// Bookmarks
const addBookmarkButton = document.getElementById('add-bookmark');
const bookmarkList = document.getElementById('bookmark-list');

function loadBookmarks() {
    chrome.storage.sync.get(['bookmarks'], (result) => {
        const bookmarks = result.bookmarks || [];
        bookmarkList.innerHTML = '';
        bookmarks.forEach((bookmark, index) => {
            const listItem = document.createElement('li');
            const link = document.createElement('a');
            link.href = bookmark.url;
            link.textContent = bookmark.title;
            link.target = '_blank';

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Delete';
            deleteButton.addEventListener('click', () => deleteBookmark(index));

            listItem.appendChild(link);
            listItem.appendChild(deleteButton);
            bookmarkList.appendChild(listItem);
        });
    });
}

function addBookmark() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tab = tabs[0];
        if (tab) {
            chrome.storage.sync.get(['bookmarks'], (result) => {
                const bookmarks = result.bookmarks || [];
                bookmarks.push({ title: tab.title, url: tab.url });
                chrome.storage.sync.set({ bookmarks }, () => {
                    loadBookmarks();
                });
            });
        }
    });
}

function deleteBookmark(index) {
    chrome.storage.sync.get(['bookmarks'], (result) => {
        const bookmarks = result.bookmarks || [];
        bookmarks.splice(index, 1);
        chrome.storage.sync.set({ bookmarks }, () => {
            loadBookmarks();
        });
    });
}

addBookmarkButton.addEventListener('click', addBookmark);
loadBookmarks();

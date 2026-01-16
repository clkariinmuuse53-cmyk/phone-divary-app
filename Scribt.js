// Liiska saacadaha caadiga ah (Default)
let cities = ['Africa/Mogadishu', 'Europe/London', 'America/New_York', 'Asia/Dubai', 'Asia/Tokyo'];

// Timezone database for city name conversion
const timezoneMap = {
    'Mogadishu': 'Africa/Mogadishu',
    'London': 'Europe/London',
    'New York': 'America/New_York',
    'Dubai': 'Asia/Dubai',
    'Tokyo': 'Asia/Tokyo',
    'Paris': 'Europe/Paris',
    'Berlin': 'Europe/Berlin',
    'Moscow': 'Europe/Moscow',
    'Beijing': 'Asia/Shanghai',
    'Sydney': 'Australia/Sydney',
    'Los Angeles': 'America/Los_Angeles',
    'Toronto': 'America/Toronto',
    'Cairo': 'Africa/Cairo',
    'Mumbai': 'Asia/Kolkata',
    'Rio de Janeiro': 'America/Sao_Paulo',
    'Istanbul': 'Europe/Istanbul',
    'Seoul': 'Asia/Seoul',
    'Singapore': 'Asia/Singapore'
};

// Popular cities for quick selection
const popularCities = ['Mogadishu', 'London', 'New York', 'Dubai', 'Tokyo', 'Paris', 'Sydney', 'Berlin'];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Load saved cities from localStorage
    const savedCities = localStorage.getItem('worldClockCities');
    if (savedCities) {
        cities = JSON.parse(savedCities);
    }
    
    updateTime();
    
    // Set up interval for real-time updates
    setInterval(updateTime, 1000);
    
    // Setup quick city buttons
    setupQuickCityButtons();
    
    // Setup Enter key listener for input
    document.getElementById('cityInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addCity();
        }
    });
});

function updateTime() {
    const clockList = document.getElementById('clockList');
    clockList.innerHTML = ''; // Clear existing clocks
    
    // Add current local time first
    const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!cities.includes(localTimeZone)) {
        addClockCard(localTimeZone, clockList, true);
    }
    
    // Add all other cities
    cities.forEach(timezone => {
        addClockCard(timezone, clockList, false);
    });
}

function addClockCard(timezone, container, isLocal) {
    const now = new Date();
    
    // Format time
    const timeOptions = { 
        timeZone: timezone, 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
    };
    
    const timeString = now.toLocaleTimeString('en-GB', timeOptions);
    
    // Format date
    const dateOptions = { 
        timeZone: timezone, 
        weekday: 'short', 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    };
    
    const dateString = now.toLocaleDateString('en-US', dateOptions);
    
    // Get city name
    const cityName = formatCityName(timezone);
    
    // Calculate offset from UTC
    const offset = getTimezoneOffset(timezone);
    
    // Create clock card HTML
    const clockCard = document.createElement('div');
    clockCard.className = 'clock-card';
    if (isLocal) {
        clockCard.classList.add('local-time');
    }
    
    clockCard.innerHTML = `
        <div class="city-info">
            <div class="city-header">
                <h3 class="city-name">${cityName} ${isLocal ? '<span class="local-badge">(Your Time)</span>' : ''}</h3>
                <button class="remove-btn" onclick="removeCity('${timezone}')" title="Remove city">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="timezone-info">
                <span class="timezone">${timezone}</span>
                <span class="offset">UTC${offset >= 0 ? '+' : ''}${offset}</span>
            </div>
            <div class="date">${dateString}</div>
        </div>
        <div class="time-display">
            <div class="time">${timeString}</div>
            <div class="am-pm">${getAmPm(timeString)}</div>
        </div>
    `;
    
    container.appendChild(clockCard);
}

function formatCityName(timezone) {
    // Extract city name from timezone
    const parts = timezone.split('/');
    let cityName = parts[parts.length - 1];
    
    // Replace underscores with spaces
    cityName = cityName.replace(/_/g, ' ');
    
    // Capitalize each word
    cityName = cityName.split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
    
    return cityName;
}

function getTimezoneOffset(timezone) {
    const now = new Date();
    const offsetMinutes = new Date(now.toLocaleString('en-US', { timeZone: timezone })).getTimezoneOffset();
    const offsetHours = -offsetMinutes / 60;
    
    // Format with 30 minute precision
    if (offsetHours % 1 === 0.5) {
        return offsetHours > 0 ? `+${Math.floor(offsetHours)}:30` : `${Math.floor(offsetHours)}:30`;
    }
    
    return offsetHours > 0 ? `+${offsetHours}` : offsetHours.toString();
}

function getAmPm(timeString) {
    const [hours] = timeString.split(':').map(Number);
    return hours < 12 ? 'AM' : 'PM';
}

function addCity() {
    const input = document.getElementById('cityInput');
    const cityName = input.value.trim();
    
    if (!cityName) {
        showMessage('Please enter a city name', 'error');
        return;
    }
    
    // Check if city exists in our map
    let timezone;
    
    if (timezoneMap[cityName]) {
        timezone = timezoneMap[cityName];
    } else {
        // Try to find by partial match
        const foundKey = Object.keys(timezoneMap).find(key => 
            key.toLowerCase().includes(cityName.toLowerCase())
        );
        
        if (foundKey) {
            timezone = timezoneMap[foundKey];
            showMessage(`Added ${foundKey} to your clock list`, 'success');
        } else {
            showMessage(`City "${cityName}" not found in database. Try: ${popularCities.join(', ')}`, 'error');
            return;
        }
    }
    
    // Check if city already exists
    if (cities.includes(timezone)) {
        showMessage(`${formatCityName(timezone)} is already in your clock list`, 'warning');
        return;
    }
    
    // Add new city
    cities.push(timezone);
    
    // Save to localStorage
    localStorage.setItem('worldClockCities', JSON.stringify(cities));
    
    // Clear input
    input.value = '';
    
    // Update display
    updateTime();
    
    // Show success message
    if (!timezoneMap[cityName]) {
        // Message already shown above
    } else {
        showMessage(`Added ${cityName} to your clock list`, 'success');
    }
}

function addPopularCity(cityName) {
    if (!timezoneMap[cityName]) {
        showMessage(`City "${cityName}" not found`, 'error');
        return;
    }
    
    const timezone = timezoneMap[cityName];
    
    if (cities.includes(timezone)) {
        showMessage(`${cityName} is already in your clock list`, 'warning');
        return;
    }
    
    cities.push(timezone);
    localStorage.setItem('worldClockCities', JSON.stringify(cities));
    updateTime();
    showMessage(`Added ${cityName} to your clock list`, 'success');
}

function removeCity(timezone) {
    cities = cities.filter(city => city !== timezone);
    localStorage.setItem('worldClockCities', JSON.stringify(cities));
    updateTime();
    showMessage(`Removed ${formatCityName(timezone)} from your clock list`, 'info');
}

function setupQuickCityButtons() {
    const quickCitiesContainer = document.getElementById('quickCities');
    if (!quickCitiesContainer) return;
    
    quickCitiesContainer.innerHTML = '';
    
    popularCities.forEach(city => {
        if (!cities.includes(timezoneMap[city])) {
            const button = document.createElement('button');
            button.className = 'city-btn';
            button.textContent = city;
            button.onclick = () => addPopularCity(city);
            quickCitiesContainer.appendChild(button);
        }
    });
}

function showMessage(message, type = 'info') {
    // Remove existing message
    const existingMessage = document.querySelector('.message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;
    messageDiv.textContent = message;
    
    // Add to container
    const container = document.querySelector('.container');
    if (container) {
        container.insertBefore(messageDiv, container.firstChild);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 3000);
    }
}

// Export/Import functionality
function exportCities() {
    const dataStr = JSON.stringify(cities, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'world-clock-cities.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
}

function importCities(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedCities = JSON.parse(e.target.result);
            if (Array.isArray(importedCities)) {
                cities = [...new Set([...cities, ...importedCities])];
                localStorage.setItem('worldClockCities', JSON.stringify(cities));
                updateTime();
                setupQuickCityButtons();
                showMessage(`Imported ${importedCities.length} cities successfully`, 'success');
            }
        } catch (error) {
            showMessage('Error importing cities file', 'error');
        }
    };
    reader.readAsText(file);
    
    // Reset file input
    event.target.value = '';
}

// Clear all cities
function clearAllCities() {
    if (confirm('Are you sure you want to remove all cities?')) {
        cities = [];
        localStorage.removeItem('worldClockCities');
        updateTime();
        setupQuickCityButtons();
        showMessage('All cities removed', 'info');
    }
}
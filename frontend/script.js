async function loadMessage() {
    const res = await fetch("/api/hello");
    const data = await res.json();
    document.getElementById("output").innerText = data.message;
}

// Данные для каждой карточки (с названиями и картинками)
const cardData = {
    1: [
        {
            title: "Жилые здания",
            text: "Возведение жилых зданий и коммерческих помещений с использованием современных материалов",
            imgs: ["img/home.jpg", "img/angar.jpg"]
        },
        {
            title: "Общественные сооружения",
            text: "Проектирование и строительство общественных сооружений согласно всем нормам и стандартам",
            imgs: ["img/home.jpg"]
        },
        {
            title: "Инновационные технологии",
            text: "Применение инновационных технологий для создания надежных конструкций",
            imgs: ["img/home.jpg", "img/home2.jpg", "img/home3.jpg"]
        },
        {
            title: "Контроль качества",
            text: "Контроль качества на всех этапах строительства",
            imgs: ["img/home.jpg"]
        },
        {
            title: "Гарантия безопасности",
            text: "Гарантия долговечности и безопасности построенных объектов",
            imgs: ["img/home.jpg", "img/home2.jpg"]
        }
    ],
    
    2: [
        {
            title: "Промышленные комплексы",
            text: "Строительство промышленных комплексов и заводов с высокими техническими требованиями",
            imgs: ["img/home.jpg"]
        },
        {
            title: "Логистические центры",
            text: "Возведение логистических центров с оптимальной планировкой",
            imgs: ["img/home.jpg", "img/home2.jpg", "img/home3.jpg", "img/home4.jpg"]
        },
        {
            title: "Системы безопасности",
            text: "Проектирование производственных помещений с системами безопасности",
            imgs: ["img/home.jpg"]
        },
        {
            title: "Специальное оборудование",
            text: "Использование специального оборудования и материалов для промышленных объектов",
            imgs: ["img/home.jpg", "img/home2.jpg"]
        },
        {
            title: "Стандарты безопасности",
            text: "Соблюдение всех норм и стандартов безопасности на производстве",
            imgs: ["img/home.jpg"]
        }
    ],
    
    3: [
        {
            title: "Зернохранилища",
            text: "Строительство зернохранилищ и складских комплексов для хранения урожая",
            imgs: ["img/angar.jpg", "img/angar2.jpg"]
        },
        {
            title: "Животноводческие фермы",
            text: "Возведение современных животноводческих ферм с оптимальными условиями",
            imgs: ["img/angar.jpg"]
        },
        {
            title: "Оросительные системы",
            text: "Проектирование оросительных систем и сельскохозяйственных сооружений",
            imgs: ["img/angar.jpg", "img/angar2.jpg", "img/angar3.jpg"]
        },
        {
            title: "Устойчивые материалы",
            text: "Применение специальных материалов, устойчивых к влаге и перепадам температур",
            imgs: ["img/angar.jpg"]
        },
        {
            title: "Эффективность агросооружений",
            text: "Обеспечение максимальной эффективности и долговечности агросооружений",
            imgs: ["img/angar.jpg", "img/angar2.jpg"]
        }
    ],
     4: [
        {
            title: "Зернохранилища",
            text: "Строительство зернохранилищ и складских комплексов для хранения урожая",
            imgs: ["img/angar.jpg", "img/angar2.jpg"]
        },
        {
            title: "Животноводческие фермы",
            text: "Возведение современных животноводческих ферм с оптимальными условиями",
            imgs: ["img/angar.jpg"]
        },
        {
            title: "Оросительные системы",
            text: "Проектирование оросительных систем и сельскохозяйственных сооружений",
            imgs: ["img/angar.jpg", "img/angar2.jpg", "img/angar3.jpg"]
        },
        {
            title: "Устойчивые материалы",
            text: "Применение специальных материалов, устойчивых к влаге и перепадам температур",
            imgs: ["img/angar.jpg"]
        },
        {
            title: "Эффективность агросооружений",
            text: "Обеспечение максимальной эффективности и долговечности агросооружений",
            imgs: ["img/angar.jpg", "img/angar2.jpg"]
        }
    ]
};

// Получаем все карточки
const cards = document.querySelectorAll('.card');
const descriptionList = document.getElementById('description-list');
const descriptionBlock = document.querySelector('.card-description'); // Элемент, к которому будем скроллить

// Функция для отображения описания
function displayDescription(cardId) {
    descriptionList.innerHTML = '';
    
    cardData[cardId].forEach((item, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'description-item';
        
        // Создаем картинки
        let imgsHTML = '';
        item.imgs.forEach(img => {
            imgsHTML += `<img src="${img}" alt="${item.title}" class="description-img">`;
        });
        
        itemDiv.innerHTML = `
            <div class="description-content">
                <div class="description-text">
                    <div class="description-header">
                        <span class="description-number">${index + 1}</span>
                        <h3 class="description-title">${item.title}</h3>
                    </div>
                    <div class="description-images">
                        ${imgsHTML}
                    </div>
                    <p class="description-text-body">${item.text}</p>
                </div>
            </div>
        `;
        
        descriptionList.appendChild(itemDiv);
    });
}

// Функция плавной прокрутки к блоку описания
function scrollToDescription() {
    if (descriptionBlock) {
        descriptionBlock.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
        });
    }
}

// Устанавливаем текст первой карточки по умолчанию
if (cards.length > 0) {
    cards[0].classList.add('active');
    displayDescription(1);
}

// Добавляем слушатели событий на карточки (переключение контента)
cards.forEach(card => {
    card.addEventListener('click', (e) => {
        // Если клик был по кнопке "Подробнее" — не переключаем карточку, обработка будет ниже
        if (e.target.closest('.more-btn')) {
            return;
        }
        
        e.preventDefault();
        
        cards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        
        const cardId = card.getAttribute('data-id');
        displayDescription(cardId);
    });
});

// Добавляем слушатели событий на кнопки "Подробнее"
const moreButtons = document.querySelectorAll('.more-btn');
moreButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Находим родительскую карточку
        const parentCard = e.target.closest('.card');
        if (parentCard) {
            // Убираем active у всех и добавляем текущей
            cards.forEach(c => c.classList.remove('active'));
            parentCard.classList.add('active');
            
            // Получаем ID и отображаем описание
            const cardId = parentCard.getAttribute('data-id');
            displayDescription(cardId);
        }
        
        // Прокручиваем к блоку с описанием
        scrollToDescription();
    });
});
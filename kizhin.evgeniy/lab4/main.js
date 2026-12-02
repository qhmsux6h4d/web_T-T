import {
    Car,
    groupCarsByMake,
    getUniqueOwners,
    groupCarsByOwnerCount,
    getCarsByOwner,
    getModelsByMake
} from './model.js';

const carForm = document.getElementById('car-form');
const carList = document.getElementById('car-list');

let cars = JSON.parse(localStorage.getItem('cars') || '[]')
    .map(car => new Car(car.make, car.model, car.owners));

function saveCars() {
    localStorage.setItem('cars', JSON.stringify(cars));
}

function asyncOperation(action) {
    return new Promise(resolve => {
        setTimeout(() => {
            action();
            saveCars();
            renderCars();
            resolve();
        }, 100);
    });
}

function renderCars() {
    carList.replaceChildren();

    cars.forEach((car, index) => {
        const card = document.createElement('article');

        const title = document.createElement('h2');
        title.textContent = `${car.make} ${car.model}`;

        const owners = document.createElement('p');
        owners.textContent = car.owners.length
            ? `Владельцы: ${car.owners.join(', ')}`
            : 'Владельцев нет';

        const ownerForm = document.createElement('form');

        const ownerInput = document.createElement('input');
        ownerInput.type = 'text';
        ownerInput.name = 'owner';
        ownerInput.placeholder = 'Имя владельца';
        ownerInput.required = true;

        const addButton = document.createElement('button');
        addButton.type = 'submit';
        addButton.textContent = 'Добавить владельца';

        const removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.textContent = 'Удалить владельца';

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.textContent = 'Удалить автомобиль';

        ownerForm.append(ownerInput, addButton, removeButton);

        ownerForm.addEventListener('submit', event => {
            event.preventDefault();

            const name = ownerInput.value.trim();

            if (!name) return;

            asyncOperation(() => {
                cars[index].addOwner(name);
            });
        });

        removeButton.addEventListener('click', () => {
            const name = ownerInput.value.trim();

            if (!name) return;

            asyncOperation(() => {
                cars[index].removeOwner(name);
            });
        });

        deleteButton.addEventListener('click', () => {
            asyncOperation(() => {
                cars.splice(index, 1);
            });
        });

        card.append(title, owners, ownerForm, deleteButton);
        carList.append(card);
    });
}

carForm.addEventListener('submit', event => {
    event.preventDefault();

    const make = carForm.elements.make.value.trim();
    const model = carForm.elements.model.value.trim();

    if (!make || !model) return;

    asyncOperation(() => {
        cars.push(new Car(make, model));
        carForm.reset();
    });
});

renderCars();


class Car {
    constructor(make, model, owners = []) {
        this.make = make;
        this.model = model;
        this.owners = owners;
    }

    addOwner(name) {
        this.owners.push(name);
    }

    removeOwner(name) {
        this.owners = this.owners.filter(owner => owner !== name);
    }

    get ownerCount() {
        return this.owners.length;
    }
}

function groupCarsByMake(cars) {
    const groups = new Map();

    for (const car of cars) {
        if (!groups.has(car.make)) {
            groups.set(car.make, []);
        }

        groups.get(car.make).push(car);
    }

    return groups;
}

function getUniqueOwners(cars) {
    return [...new Set(cars.flatMap(car => car.owners))];
}

function groupCarsByOwnerCount(cars) {
    const groups = new Map();

    for (const car of cars) {
        if (!groups.has(car.ownerCount)) {
            groups.set(car.ownerCount, []);
        }

        groups.get(car.ownerCount).push(car);
    }

    return groups;
}

function getCarsByOwner(cars, name) {
    return cars.filter(car => car.owners.includes(name));
}

function getModelsByMake(cars, make) {
    return cars
        .filter(car => car.make === make)
        .map(car => car.model);
}

export {
    Car,
    groupCarsByMake,
    getUniqueOwners,
    groupCarsByOwnerCount,
    getCarsByOwner,
    getModelsByMake
};


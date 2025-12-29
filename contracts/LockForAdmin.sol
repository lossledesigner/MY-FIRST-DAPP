// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract LockForAdmin {
    enum Gender { Masculin, Feminin, Autre }
    enum MaritalStatus { Celibataire, Marie, Divorce, Veuf, Separe }

    struct Person {
        string firstName;
        string lastName;
        uint8 age;
        string location;
        string profession;
        Gender gender;
        MaritalStatus maritalStatus;
        bool isRegistered;
    }

    mapping(address => Person) public people;
    address[] private registeredAddresses;

    address public admin; // adresse admin/owner

    event PersonRegistered(address indexed user, string firstName, string lastName, uint8 age, string location, string profession, Gender gender, MaritalStatus maritalStatus);
    event PersonDeleted(address indexed user);
    event UpdatePerson(address indexed user, string firstName, string lastName, uint8 age, string location, string profession, Gender gender, MaritalStatus maritalStatus);
    event AdminTransferred(address indexed previousAdmin, address indexed newAdmin);

    modifier notRegistered() {
        require(!people[msg.sender].isRegistered, "User already registered");
        _;
    }

    modifier onlyRegistered() {
        require(people[msg.sender].isRegistered, "User not registered");
        _;
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }

    constructor() {
        admin = msg.sender; // celui qui déploie devient admin
    }

    // Permet à l'admin de transférer le rôle (optionnel)
    function transferAdmin(address newAdmin) external onlyAdmin {
        require(newAdmin != address(0), "Zero address");
        emit AdminTransferred(admin, newAdmin);
        admin = newAdmin;
    }

    // ----- Pour utilisateurs lambda : créer/modifier/supprimer SON profil -----
    function registerPerson(
        string memory _firstName,
        string memory _lastName,
        uint8 _age,
        string memory _location,
        string memory _profession,
        Gender _gender,
        MaritalStatus _maritalStatus
    ) public notRegistered {
        require(_age > 0 && _age < 150, "Invalid age");
        require(bytes(_firstName).length > 0, "First name is required");
        require(bytes(_lastName).length > 0, "Last name is required");

        people[msg.sender] = Person({
            firstName: _firstName,
            lastName: _lastName,
            age: _age,
            location: _location,
            profession: _profession,
            gender: _gender,
            maritalStatus: _maritalStatus,
            isRegistered: true
        });

        registeredAddresses.push(msg.sender);

        emit PersonRegistered(msg.sender, _firstName, _lastName, _age, _location, _profession, _gender, _maritalStatus);
    }

    function personUpdated (
        string memory _firstName,
        string memory _lastName,
        uint8 _age,
        string memory _location,
        string memory _profession,
        Gender _gender,
        MaritalStatus _maritalStatus
    ) public onlyRegistered {
        require(_age > 0 && _age < 150, "Invalid age");
        require(bytes(_firstName).length > 0, "First name is required");
        require(bytes(_lastName).length > 0, "Last name is required");

        Person storage person = people[msg.sender];

        person.firstName = _firstName;
        person.lastName = _lastName;
        person.age = _age;
        person.location = _location;
        person.profession = _profession;
        person.gender = _gender;
        person.maritalStatus = _maritalStatus;

        emit UpdatePerson(msg.sender, _firstName, _lastName, _age, _location, _profession, _gender, _maritalStatus);
    }

    function deletePerson() public onlyRegistered {
        delete people[msg.sender];

        // Retirer l'adresse du tableau registeredAddresses
        for (uint i = 0; i < registeredAddresses.length; i++) {
            if (registeredAddresses[i] == msg.sender) {
                registeredAddresses[i] = registeredAddresses[registeredAddresses.length - 1];
                registeredAddresses.pop();
                break;
            }
        }

        emit PersonDeleted(msg.sender);
    }
      
    // fonction qui permet d'afficher les address les utilisateur enregistrer

    function getRegisteredAddresses() external view returns (address[] memory) {
    return registeredAddresses;

      }


    // ----- Fonctions admin : gérer n'importe quelle adresse -----
    function registerPersonFor(
        address user,
        string memory _firstName,
        string memory _lastName,
        uint8 _age,
        string memory _location,
        string memory _profession,
        Gender _gender,
        MaritalStatus _maritalStatus
    ) public onlyAdmin {
        require(user != address(0), "Invalid address");
        require(!people[user].isRegistered, "Target already registered");
        require(_age > 0 && _age < 150, "Invalid age");
        require(bytes(_firstName).length > 0, "First name is required");
        require(bytes(_lastName).length > 0, "Last name is required");

        people[user] = Person({
            firstName: _firstName,
            lastName: _lastName,
            age: _age,
            location: _location,
            profession: _profession,
            gender: _gender,
            maritalStatus: _maritalStatus,
            isRegistered: true
        });

        registeredAddresses.push(user); 

        emit PersonRegistered(user, _firstName, _lastName, _age, _location, _profession, _gender, _maritalStatus);
    }

    function updatePersonFor(
        address user,
        string memory _firstName,
        string memory _lastName,
        uint8 _age,
        string memory _location,
        string memory _profession,
        Gender _gender,
        MaritalStatus _maritalStatus
    ) public onlyAdmin {
        require(user != address(0), "Invalid address");
        require(people[user].isRegistered, "Target not registered");
        require(_age > 0 && _age < 150, "Invalid age");

        Person storage person = people[user];

        person.firstName = _firstName;
        person.lastName = _lastName;
        person.age = _age;
        person.location = _location;
        person.profession = _profession;
        person.gender = _gender;
        person.maritalStatus = _maritalStatus;

        emit UpdatePerson(user, _firstName, _lastName, _age, _location, _profession, _gender, _maritalStatus);
    }

    function deletePersonFor(address user) public onlyAdmin {
        require(user != address(0), "Invalid address");
        require(people[user].isRegistered, "Target not registered");

        delete people[user];

        // Retirer l'adresse du tableau registeredAddresses
        for (uint i = 0; i < registeredAddresses.length; i++) {
            if (registeredAddresses[i] == user) {
                registeredAddresses[i] = registeredAddresses[registeredAddresses.length - 1];
                registeredAddresses.pop();
                break;
            }
        }

        emit PersonDeleted(user);
    }

    // ----- Helpers -----
    function isRegistered(address user) public view returns (bool) {
        return people[user].isRegistered;
    }

    function getMyProfile() public view returns (
        string memory, string memory, uint8, string memory, string memory, Gender, MaritalStatus
    ) {
        require(people[msg.sender].isRegistered, "User not registered");
        Person storage person = people[msg.sender];
        return (person.firstName, person.lastName, person.age, person.location, person.profession, person.gender, person.maritalStatus);
    }

    function getPersonByAddress(address user) external view returns (
        string memory, string memory, uint8, string memory, string memory, Gender, MaritalStatus
    ) {
        require(people[user].isRegistered, "This user is not registered");
        Person storage person = people[user];
        return (person.firstName, person.lastName, person.age, person.location, person.profession, person.gender, person.maritalStatus);
    }

    function getAllPeople() external view returns (Person[] memory) {
        uint count = registeredAddresses.length;
        Person[] memory allPeople = new Person[](count);
        for (uint i = 0; i < count; i++) {
            allPeople[i] = people[registeredAddresses[i]];
        }
        return allPeople;
    }
}

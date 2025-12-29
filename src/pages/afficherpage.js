import { useState,useEffect} from "react";
import { ethers } from "ethers";
import LockForAdmin from '../artifacts/contracts/LockForAdmin.sol/LockForAdmin.json';
import { Link, useNavigate} from 'react-router-dom';

import styles from './personStyle.module.css';
const contractAddress = '0x12F355d44e3146eE389AD85047d9B9D4abdb98a6';

export default function GetAllPoplePage(){
 
    
        const [account, setAccount ]= useState(null);
        const [loading, setLoading ]= useState(false);
        const [message, setMessage ]= useState("");
        const [admin, setAdmin] = useState("");
        const [people, setPeople] = useState([]);
        const [contract, setContract] = useState(null);
        const [isAdmin, setIsAdmin] = useState(false);
        const [targetAddress, setTargetAddress] = useState(""); // pour admin
        const navigate = useNavigate();
        
    
        // États pour la pagination
        const [currentPage, setCurrentPage] = useState(1);
        const [itemsPerPage, setItemsPerPage] = useState(5); // Nombre d'éléments par page

        
    
        useEffect(() => {
            checkConnection();
          }, []);
        
          async function checkConnection() {
            if (window.ethereum?.selectedAddress) {
              await connectWallet();
            }
          }
        
          async function requestAccount() {
            if (window.ethereum) {
              return await window.ethereum.request({ method: 'eth_requestAccounts' });
            }
            throw new Error("MetaMask non installé");
          }
        
          async function connectWallet() {
            try {
              setLoading(true);
              await requestAccount();
              const provider = new ethers.BrowserProvider(window.ethereum);
              const signer = await provider.getSigner();
              const address = await signer.getAddress();
              setAccount(address);
              
              const contractInstance = new ethers.Contract(
                contractAddress,
                LockForAdmin.abi,
                signer
              );
              setContract(contractInstance);
              setMessage("");
              
              const adminAddress = await contractInstance.admin();
              setIsAdmin(adminAddress.toLowerCase() === address.toLowerCase());
    
    
              // Écouter les changements de compte
              window.ethereum.on('accountsChanged', handleAccountsChanged);
            } catch (err) {
              setMessage(err.message || "Erreur de connexion");
            } finally {
              setLoading(false);
            }
          }
        
          function handleAccountsChanged(accounts) {
            if (accounts.length === 0) {
              setAccount(null);
              setContract(null);
              setMessage("Veuillez connecter votre wallet");
            } else if (accounts[0] !== account) {
              setAccount(accounts[0]);
              // Reconnecter le contrat avec le nouveau compte
              connectWallet();
            }
          }


    async function loadData() {
    try {
      const adminAddr = await contract.admin();
      setAdmin(adminAddr);
      setIsAdmin(adminAddr.toLowerCase() === account.toLowerCase());

      if (adminAddr.toLowerCase() === account.toLowerCase()) {
        // 👑 Admin : voir tout le monde

       const addresses = await contract.getRegisteredAddresses(); // Vous devrez ajouter cette fonction dans votre contrat
       const allPeopleWithAddress = [];

       for (let i = 0; i < addresses.length; i++) {
                    const person = await contract.getPersonByAddress(addresses[i]);
                    const formatted = {
                        address: addresses[i],
                        firstName: person[0],
                        lastName: person[1],
                        age: person[2],
                        location: person[3],
                        profession: person[4],
                        gender: ["Masculin", "Féminin", "Autre"][Number(person[5])],
                        maritalStatus: ["Célibataire", "Marié(e)", "Divorcé(e)", "Veuf/Veuve", "Séparé(e)"][Number(person[6])],
                    };
                    allPeopleWithAddress.push(formatted);
                }
                setPeople(allPeopleWithAddress);
                 setCurrentPage(1); // Reset à la première page quand on charge de nouvelles données
      
      
      } 
      else {
        // 👤 Utilisateur : voir uniquement son profil
          const person = await contract.getMyProfile();
          const formatted = {
          address: account, // L'adresse de l'utilisateur connecté
          firstName: person[0],
          lastName: person[1],
          age: person[2],
          location: person[3],
          profession: person[4],
          gender: ["Masculin", "Féminin", "Autre"][Number(person[5])],
          maritalStatus: ["Célibataire", "Marié(e)", "Divorcé(e)", "Veuf/Veuve", "Séparé(e)"][Number(person[6])],
         
        };
        setPeople([formatted]);
      }
    } catch (error) {
      console.error(error);
      alert("Erreur lors du chargement des données !");
    }
  }



 
    // Calcul des données pour la pagination
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = people.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(people.length / itemsPerPage);

    // Fonction pour changer de page
    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    // Fonction pour aller à la page précédente
    const goToPreviousPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    // Fonction pour aller à la page suivante
    const goToNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };


   
  // Fonction pour gérer la modification
    const handleModify = (personAddress) => {
        navigate(`/register/${personAddress}`);
    };




return (
    <div className="container" style={{ padding: "30px", fontFamily: "Arial" }}>
      <h1>📋 Gestion des personnes</h1>

      <button onClick={connectWallet} className={styles.btnWalleCon}>
        {account ? `✅ Connecté : ${account}` : "🔗 Se connecter"}
      </button>

      {account && (
        <>
          <p>
            <strong>Rôle :</strong>{" "}
            {isAdmin ? "👑 Administrateur" : "👤 Utilisateur"}
          </p>

          <h2>{isAdmin ? "Toutes les personnes enregistrées" : "Votre profil"}</h2>
           <button onClick={loadData} style={{ marginBottom: 10 }}>{isAdmin ? "voir les enregistrément" : " voir Votre profil"}</button>
          
            {isAdmin && people.length > 0 && (
                        <div style={{ marginBottom: "15px" }}>
                            <label style={{ display:"flex" ,justifyContent:"left", width:"20%"}}>
                                Éléments par page: 
                                <select 
                                    value={itemsPerPage} 
                                    onChange={(e) => {
                                        setItemsPerPage(Number(e.target.value));
                                        setCurrentPage(1);
                                    }}
                                    style={{ marginLeft: "10px", padding: "5px" }}
                                >
                                    <option value={3}>3</option>
                                    <option value={5}>5</option>
                                    <option value={10}>10</option>
                                    <option value={20}>20</option>
                                </select>
                            </label>
                        </div>
                    )}
         
       {currentItems.length === 0 ? (
            <p>Aucune donnée disponible.</p>
          ) : (
            <>
            <table border="1" cellPadding="10" style={{ borderCollapse: "collapse", width: "100%" }}>
              <thead>
                <tr style={{backgroundColor:"#eee"}}>
                  {isAdmin && <th>Adresse</th>}
                  <th>Prénom</th>
                  <th>Nom</th>
                  <th>Âge</th>
                  <th>Localisation</th>
                  <th>Profession</th>
                  <th>Sexe</th>
                  <th>Statut matrimonial</th>
                  <th>Actions</th>

                </tr>
              </thead>
              <tbody style={{textTransform:"lowercase"}}>
                {currentItems.map((p, index) => (
                  <tr key={index}>
                    {isAdmin && <td title={p.address}>{p.address.slice(0, 6)}...{p.address.slice(-4)}</td>}
                    <td>{p.firstName}</td>
                    <td>{p.lastName}</td>
                    <td>{p.age.toString()}</td>
                    <td>{p.location}</td>
                    <td>{p.profession}</td>
                    <td>{p.gender}</td>
                    <td>{p.maritalStatus}</td>
                    <td>{isAdmin ? (<> <button onClick={() => handleModify(p.address)} className={styles.btnDelect} > Supprimer</button>{" "}<button  onClick={() => handleModify(p.address)} className={styles.btnUpdat}> modifier</button> </>)
                    :(<button  className={styles.btnUpdat} >
                    <Link to = "/modif ">modifier</Link>
                    </button>)}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>

          {isAdmin && totalPages > 1 && (
                <div style={{ marginTop: "20px", textAlign: "center" }}>
                  <button 
                    onClick={goToPreviousPage} 
                    disabled={currentPage === 1}
                    style={{ margin: "0 5px", padding: "5px 10px" }}
                  >
                    Précédent
                  </button>
                  
                  {/* Affichage des numéros de page */}
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => paginate(page)}
                      style={{
                        margin: "0 2px",
                        padding: "5px 10px",
                        backgroundColor: currentPage === page ? "#007bff" : "#f8f9fa",
                        color: currentPage === page ? "white" : "black",
                        border: "1px solid #dee2e6"
                      }}
                    >
                      {page}
                    </button>
                  ))}
                  
                  <button 
                    onClick={goToNextPage} 
                    disabled={currentPage === totalPages}
                    style={{ margin: "0 5px", padding: "5px 10px" }}
                  >
                    Suivant
                  </button>
                  
                  <div style={{ marginTop: "10px", fontSize: "14px" }}>
                    Page {currentPage} sur {totalPages} 
                    ({people.length} personne{people.length > 1 ? 's' : ''} au total)
                  </div>
                </div>
              )}
            </>
)}
        </>
      )}
    </div>
  );
}



        

 
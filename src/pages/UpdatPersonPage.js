import { useState , useEffect } from "react";
import { ethers } from "ethers";
import LockForAdmin from '../artifacts/contracts/LockForAdmin.sol/LockForAdmin.json';
import { Link, useNavigate} from 'react-router-dom';
import styles from './personStyle.module.css';


const contractAddress = '0x12F355d44e3146eE389AD85047d9B9D4abdb98a6';

export default function EngertrerPersonPage(){


    const [account, setAccount ]= useState(null);
    const [loading, setLoading ]= useState(false);
    const [errors, setErrors] = useState({});
    const [message, setMessage ]= useState('');
    const [ contract, setContract] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    // const [targetAddress, setTargetAddress] = useState(""); // pour admin
    const navigate = useNavigate();

    const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    age: "",
    location: "",
    profession: "",
    gender: "0",
    maritalStatus: "0",
  });

    

    useEffect(() => {
        checkConnection();
      }, []);
      
    // Charger les données de la personne quand le contrat et le compte sont disponibles
    useEffect(() => {
        if (contract && account) {
            loadPersonData();
        }
    }, [contract, account]);

    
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
    
      function handleAccountsChanged (accounts) {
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
    


  // Gérer les changements dans les inputs
  // const handleChange = (e) => {
  //   const { name, value } = e.target;
  //   setForm((prev) => ({ ...prev, [name]: value }));
  // };


 

// fonction permetant de recuperer les utilisateurs en fonction de leurs address

    async function loadPersonData(){
        try {

          if (!contract || !account) return;

            const personData = await contract.getPersonByAddress(account);
            setForm({
                firstName: personData[0],
                lastName: personData[1],
                age: personData[2].toString(),
                location: personData[3],
                profession: personData[4],
                gender: personData[5].toString(),
                maritalStatus: personData[6].toString(),
            });
        } catch (error) {
            console.error("Erreur lors du chargement des données:", error);
            setMessage("Erreur lors du chargement des données de la personne");
        }
    }


async function handleUpdate() {
    if (!contract) return alert("Contrat non connecté !");
    try {
      const tx = await contract.personUpdated(
        form.firstName,
        form.lastName,
        parseInt(form.age),
        form.location,
        form.profession,
        parseInt(form.gender),
        parseInt(form.maritalStatus)
      );

      await tx.wait();
      navigate('/list');
      alert("✅ Enregistrement personnel réussi !");
    } catch (err) {
      console.error(err);
      alert("❌ Erreur lors de l'enregistrement personnel");
    }
  }

  
  
  


  // function pour gerer l annulation reset
    const handleCancel = () => {
    setForm({ firstName: "", lastName: "",lastName: "",age: "",location: "",profession: "",gender: "",maritalStatus: "" }); // réinitialiser les champs
     setErrors({});    
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };


  const validateForm = () => {
   const newErrors = {};
     
    // nom : au moins 2 caractères
  if (!form.firstName.trim()) {
    newErrors.firstName = 'Le nom est obligatoire';
  } else if (form.firstName.trim().length < 2) {
    newErrors.firstName = 'nom doit contenir au moins 2 caractères';
  } else if (!/^[a-zA-ZÀ-ÿ\s\-']+$/.test(form.firstName)) {
  newErrors.firstName = 'Le nom ne doit contenir que des lettres';
}

   // Prénom : au moins 2 caractères
  if (!form.lastName.trim()) {
    newErrors.lastName = 'Le prénom est obligatoire';
  } else if (form.lastName.trim().length < 2) {
    newErrors.lastName = 'Le prénom doit contenir au moins 2 caractères';
  } else if (!/^[a-zA-ZÀ-ÿ\s\-']+$/.test(form.lastName)) {
  newErrors.lastName = 'Le prénom ne doit contenir que des lettres';
}


  // Âge : entre 18 et 120 ans
  if (!form.age) {
    newErrors.age = 'L\'âge est obligatoire';
  } else {
    const age = parseInt(form.age);
    if (isNaN(age) || age < 18 || age > 120) {
      newErrors.age = 'L\'âge doit être entre 18 et 120 ans';
    }
  }

  // localisation : au moins 2 caractères
  if (!form.location.trim()) {
    newErrors.location = 'La location est obligatoire';
  } else if (form.location.trim().length < 2) {
    newErrors.location = 'La profession doit contenir au moins 2 caractères';
  }

   // Profession : au moins 2 caractères
  if (!form.profession.trim()) {
    newErrors.profession = 'La profession est obligatoire';
  } else if (form.profession.trim().length < 2) {
    newErrors.profession = 'La profession doit contenir au moins 2 caractères';
  }

  // genre : au moins 2 caractères
    if (!form.gender) newErrors.gender = 'Le genre est obligatoire';

    // La situation familiale 

    if (!form.maritalStatus) newErrors.maritalStatus = 'La situation familiale est obligatoire';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };




  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
     handleUpdate();
    }
  };







  return (
    <div className="container">
      <h2>📝Mondifiern vos inforlation</h2>
      <button onClick={connectWallet}> Compte connecté :</button>
      <p>Compte connecté : {account ? account : "Non connecté"}</p>

        <form onSubmit={handleSubmit}>

          <div className={styles.formGroup}>
          <div style={{ display: "flex", flexDirection: "column", flex: "1",}}>
            <input name="firstName" placeholder="nom" onChange={handleChange} value={form.firstName} required /><br />
        
             {errors.firstName && <p className={styles.errorText}>{errors.firstName}</p>}
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: "1",}}>
              <input name="lastName" placeholder="prénom" onChange={handleChange}  value={form.lastName} required /><br />

              {errors.lastName && <span className={styles.errorText}>{errors.lastName}</span>}
          </div>
          <div style={{ display: "flex",  flexDirection: "column", flex: "1",}}>
            <input name="age" type="number" placeholder="Âge" onChange={handleChange} value={form.age} required /><br />
            {errors.age && <span className={styles.errorText}>{errors.age}</span>}

          </div>

      </div>
       
        <div className={styles.formGroup}>
          <div style={{ display: "flex", flexDirection: "column", flex: "1",}}>
             <input name="location" placeholder="Localisation" onChange={handleChange} value={form.location}  required /><br />
             {errors.location && <span className={styles.errorText}>{errors.location}</span>}
          </div>
          <div style={{ display: "flex", flexDirection: "column" ,flex: "1", }}>
             <input name="profession" placeholder="Profession" onChange={handleChange}  value={form.profession} required /><br />
             {errors.profession && <span className={styles.errorText}>{errors.profession}</span>}
          </div>
        </div>

        <div className={styles.formGroup}>

         <div style={{ display: "flex", flexDirection: "column", marginBottom: "10px" ,flex: "1", textAlign:"left",}}> 
          <label style={{ fontWeight:"600"}} >Genre:</label>
          <select name="gender" onChange={handleChange} value={form.gender} required >
          <option value="0">Masculin</option>
          <option value="1">Féminin</option>
          <option value="2">Autre</option>
          </select>  
          {errors.gender && <span className={styles.errorText}>{errors.gender}</span>}
          
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginBottom: "10px",flex: "1",textAlign:"left" }}>
        <label style={{ fontWeight:"600"}} >Situation :</label>
        <select name="maritalStatus" onChange={handleChange} value={form.maritalStatus} required >
          <option value="0">Célibataire</option>
          <option value="1">Marié</option>
          <option value="2">Divorcé</option>
          <option value="3">Veuf</option>
          <option value="4">Séparé</option>
        </select>
        {errors.maritalStatus && <span className={styles.errorText}>{errors.maritalStatus}</span>}
        </div>
        </div>
        <div className={styles.formGroup} style={{ justifyContent:'center',}}>
          <button type="submit" className={styles.submitBtn} style={{ display: "flex", flexDirection: "column" ,flex: "1", }}>Modifire</button>
          <button onClick={handleCancel} className={styles.btnDelect} style={{ display: "flex", flexDirection: "column" ,flex: "1", }}>annuler</button>
        </div>
     </form>
    </div>
  );

}
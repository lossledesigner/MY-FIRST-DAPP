import { BrowserRouter as Router, Routes, Route, Link,useLocation } from "react-router-dom";
import EngertrerPersonPage from "./pages/enregistrerpage";
import GetAllPoplePage from "./pages/afficherpage";
import UpdatePerson from "./pages/UpdatPersonPage";
// import SangarelosseniPage from "./pages/SangarelosseniPage";
// import UpdatePersonPage from "./pages/updatePerson";

import styles from './pages/personStyle.module.css';

 function ContentApp() {

 const location = useLocation();

  return (
  
      <div className={styles.container}>

       { location.pathname === "/" && (
        <nav style={{ margin: "10px" }}>
          <h1>Bienvenue sur votre espace de gestion !</h1>
          <p style={{fontSize:"22px"}}>Que souhaitez-vous faire ?</p>
          <button className={styles.btnregist} style={{backgroundColor:"#22c553ff"}}>
            <Link to="/register">Nouvel enregistrement</Link>
          </button>{" "}
          <button className={styles.btngetPople} style={{backgroundColor:"#22bac5ff"}}>
            <Link to="/list">Consulter votre enregistrement</Link>
          </button>
        </nav>
      )}

      <Routes>
        <Route path="/register" element={<EngertrerPersonPage />}/>
        <Route path="/register/:address" element={<EngertrerPersonPage />} />
        <Route path="/list" element={<GetAllPoplePage />} />
        <Route path="/modif" element={<UpdatePerson/>}/>
      </Routes>
      </div>
  );

  
}

export default function App(){

  return (
    <Router>
      <ContentApp/>
    </Router>
  )

}

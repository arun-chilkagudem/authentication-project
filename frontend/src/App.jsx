import {
    BrowserRouter
} from "react-router-dom";

import Navbar from "./components/Navbar";
import AppRoutes from "./routes/AppRoutes";

const App = () => {
    return (
        <BrowserRouter>
            <Navbar />

            <main className="page-container">
                <AppRoutes />
            </main>
        </BrowserRouter>
    );
};

export default App;
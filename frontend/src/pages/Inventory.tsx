import { useProfile } from "@/components/helpers/useProfile";
import Inventory from "@/components/inventory/Inventory"


function InventoryPage() {
    let {logout} = useProfile();

    function onExit(_: React.MouseEvent<HTMLButtonElement>) {
        logout()
    }
    return (
        <main>
            <title>Инвентарь</title>
            <div style={{width: '100%', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
                <h1 style={{display: 'inline',}}>Твои пожитки</h1>
                <button className="cta-btn" style={{width: '100px', height: 'fit-content'}} onClick={onExit}>
                    <span>Выйти</span>
                </button>
            </div>
            <Inventory />
        </main>
    )
}

export default InventoryPage

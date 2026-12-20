import { useProfile } from "@/components/helpers/useProfile";
import Inventory from "@/components/inventory/Inventory"


function InventoryPage() {
    let {logout} = useProfile();

    function onExit(_: React.MouseEvent<HTMLButtonElement>) {
        logout()
    }

    function onDeleteAcc(_: React.MouseEvent<HTMLButtonElement>) {
        logout()
    }

    return (
        <main>
            <title>Инвентарь</title>
            <div style={{width: '100%', display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
                <h1 style={{display: 'inline',}}>Твои пожитки</h1>
                <div style={{display: "flex", flexDirection: 'row', alignItems: 'center', gap: '36px'}}>
                    <button className="cta-btn" style={{width: '100px', height: 'fit-content', textAlign: 'center'}} onClick={onExit}>
                        <span>Удалить мой аккаунт с позором</span>
                    </button>
                    <button className="cta-btn" style={{width: '100px', height: 'fit-content'}} onClick={onDeleteAcc}>
                        <span>Выйти</span>
                    </button>
                </div>
            </div>
            <Inventory />
        </main>
    )
}

export default InventoryPage

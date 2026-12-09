import {requireChatGPTUser} from "../chatgpt-auth";
import {editor,readCatalog} from "../../lib/catalog";
import StudioEditor from "./studio-editor";
export const dynamic="force-dynamic";
export default async function Edit(){const user=await requireChatGPTUser("/studio-edit");if(!await editor(true))return <main className="access-message"><h1>Studio owner access required.</h1><a href="/">Return to the portfolio</a></main>;return <StudioEditor initial={await readCatalog("draft")} user={user.displayName}/>;}

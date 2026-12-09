export const CATEGORIES = ["fashion", "documentaries", "weddings", "portraits", "events"] as const;
export type Category = typeof CATEGORIES[number];
export type Media = { id:string; kind:"image"|"video"; src:string; poster?:string; width:number; height:number; alt:string; originalName?:string };
export type Project = { id:string; category:Category; title:string; description:string; visible:boolean; media:Media[] };
export type Catalog = { revision:number; settings:{ categoryLabels?:Partial<Record<Category,string>>; heroVideo:string; heroPoster:string; about:string; phones:string[]; karachi:string; hyderabad:string }; projects:Project[] };

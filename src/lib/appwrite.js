import { Account, Client, Functions, ID, Permission, Query, Role, Storage, TablesDB } from 'appwrite'

const endpoint = 'https://sgp.cloud.appwrite.io/v1'
const projectId = '6b2171dd000a4c1224ea'



export const appwriteConfigured = Boolean(projectId)
const client = new Client().setEndpoint(endpoint).setProject(projectId || 'missing-project-id')
export const account = new Account(client)
export const tablesDB = new TablesDB(client)
export const storage = new Storage(client)
export const functions = new Functions(client)


export async function callBackend(path,{method='GET',data={},authenticated=false}={}){
 const [route,params='']=path.split('?')
 const headers={'Content-Type':'application/json'}
 if(authenticated)headers.Authorization='Bearer '+(await account.createJWT({duration:900})).jwt
 const response=await fetch('/api/studio?route='+encodeURIComponent(route)+'&'+params,{headers,method,body:method==='GET'?undefined:JSON.stringify(data)})
 const result=await response.json()
 if(!response.ok)throw Error(result.message||'Request failed')
 return result
}
export let liveConfig={}
export let paymentsReady=false
export async function bootstrap(){
 const result=await callBackend('/catalog')
 liveConfig=result.config
 paymentsReady=result.payments
}
export async function getCurrentUser() {
  if (!appwriteConfigured) return null
  try { return await account.get() } catch { return null }
}

async function clearCurrentSession() {
  try {
    await account.deleteSession({ sessionId: 'current' })
  } catch (error) {
    if (Number(error?.code) !== 401 && error?.type !== 'user_unauthenticated') throw error
  }
}

export async function registerAccount({ email, password, name }) {
  if (!appwriteConfigured) throw new Error('Appwrite is not configured. Add VITE_APPWRITE_PROJECT_ID.')
  await clearCurrentSession()
  await account.create({ userId: ID.unique(), email: String(email).trim().toLowerCase(), password, name: name || email.split('@')[0] })
  return account.createEmailPasswordSession({ email: String(email).trim().toLowerCase(), password })
}

export async function loginAccount({ email, password }) {
  if (!appwriteConfigured) throw new Error('Appwrite is not configured. Add VITE_APPWRITE_PROJECT_ID.')
  await clearCurrentSession()
  return account.createEmailPasswordSession({ email: String(email).trim().toLowerCase(), password })
}

export async function logoutAccount() {
  try {
    await account.deleteSession({ sessionId: 'current' })
  } catch (error) {
    if (Number(error?.code) !== 401 && error?.type !== 'user_unauthenticated') throw error
  }
}


export async function listWeddingTemplates(){
 const {websites}=await import('../CustomDesign')
 const {catalogue}=await import('./studio')
 const {config}=await callBackend('/catalog');return catalogue(websites(config),config).filter(t=>!t.hidden)
}
export async function saveWeddingProject({wedding,template}){
 return (await adminRequest('/save',{method:'POST',data:{wedding,templateId:template.id}})).project
}
export async function loadWeddingProject(){return (await adminRequest('/mine')).project}
export async function listMyOrders(){return (await adminRequest('/orders')).rows}
export async function listWeddingRsvps(){return (await adminRequest('/my-rsvps')).rows}
export async function claimFreeTemplate({ templateId, projectId }) {
  return callBackend('/claim-free', { method: 'POST', authenticated: true, data: { templateId, projectId } })
}

export async function updateAdminTemplateStatus(data) {
  return callBackend('/admin/template-status', { method: 'POST', authenticated: true, data })
}

export async function createCashfreeOrder({ templateId, phone, projectId }) {
  return callBackend('/create-order', { method: 'POST', authenticated: true, data: { templateId, phone, projectId } })
}

export async function verifyCashfreePayment(orderId) {
  return callBackend('/verify', { method: 'POST', authenticated: true, data: { orderId } })
}

export async function publishWedding(orderId) {
  return callBackend('/publish', { method: 'POST', authenticated: true, data: { orderId } })
}

export async function loadPublicWedding(slug) {
  return callBackend(`/public-wedding?slug=${encodeURIComponent(slug)}`)
}

export async function submitWeddingRsvp(data) {
  return callBackend('/rsvp', { method: 'POST', data })
}

export async function adminRequest(path, { method = 'GET', data = {} } = {}) {
  return callBackend(path, { method, data, authenticated: true })
}

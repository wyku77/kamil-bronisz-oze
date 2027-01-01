import CpApp from './CpApp'
import '../index.css'
import { uruchom } from '../lib/start'
import { ustawWhatsappCp } from '../data/cp'

ustawWhatsappCp()
uruchom(<CpApp />)

import { randomBytes } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { createInterface } from 'node:readline'
import { stdin, stdout } from 'node:process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcryptjs'

const backendDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const envPath = resolve(backendDirectory, '.env')
const envExamplePath = resolve(backendDirectory, '.env.example')

function ask(question) {
  const prompt = createInterface({ input: stdin, output: stdout })
  return new Promise((resolveAnswer) => {
    prompt.question(question, (answer) => {
      prompt.close()
      resolveAnswer(answer.trim())
    })
  })
}

function askHidden(question) {
  if (!stdin.isTTY || typeof stdin.setRawMode !== 'function') {
    throw new Error('Run this command in an interactive terminal so the password can be hidden.')
  }

  return new Promise((resolveAnswer, reject) => {
    let value = ''
    stdout.write(question)
    stdin.setEncoding('utf8')
    stdin.setRawMode(true)
    stdin.resume()

    function finish(error) {
      stdin.off('data', onData)
      stdin.setRawMode(false)
      stdin.pause()
      stdout.write('\n')
      if (error) reject(error)
      else resolveAnswer(value)
    }

    function onData(chunk) {
      for (const character of chunk) {
        if (character === '\u0003') {
          finish(new Error('Setup cancelled.'))
          return
        }
        if (character === '\r' || character === '\n') {
          finish()
          return
        }
        if (character === '\u007f' || character === '\b') {
          value = value.slice(0, -1)
        } else if (character.charCodeAt(0) >= 32) {
          value += character
        }
      }
    }

    stdin.on('data', onData)
  })
}

function setEnvValue(contents, key, value) {
  const line = `${key}=${value}`
  const pattern = new RegExp(`^${key}=.*$`, 'm')
  if (pattern.test(contents)) return contents.replace(pattern, () => line)
  return `${contents.trimEnd()}\n${line}\n`
}

async function main() {
  let contents
  try {
    contents = await readFile(envPath, 'utf8')
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    contents = await readFile(envExamplePath, 'utf8')
  }

  if (/^ADMIN_PASSWORD_HASH=.+$/m.test(contents)) {
    const replace = await ask('Existing admin credentials found. Replace them? (y/N): ')
    if (replace.toLowerCase() !== 'y') {
      stdout.write('No changes made.\n')
      return
    }
  }

  const username = await ask('Admin username (email or simple username): ')
  if (!/^[A-Za-z0-9._@+-]{1,190}$/.test(username)) {
    throw new Error('Use 1 to 190 letters, numbers, or . _ @ + - for the username.')
  }

  const password = await askHidden('Admin password (hidden): ')
  const confirmation = await askHidden('Confirm admin password (hidden): ')
  const passwordLength = Buffer.byteLength(password, 'utf8')
  if (password !== confirmation) throw new Error('The passwords did not match.')
  if (passwordLength < 12 || passwordLength > 72) {
    throw new Error('Use an admin password between 12 and 72 bytes.')
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const jwtSecret = randomBytes(48).toString('hex')
  contents = setEnvValue(contents, 'ADMIN_USERNAME', username)
  contents = setEnvValue(contents, 'ADMIN_PASSWORD_HASH', passwordHash)
  contents = setEnvValue(contents, 'ADMIN_JWT_SECRET', jwtSecret)
  await writeFile(envPath, contents, { encoding: 'utf8', mode: 0o600 })
  stdout.write('Admin credentials saved to backend/.env. Secrets were not displayed.\n')
  stdout.write('Restart the backend before signing in.\n')
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})

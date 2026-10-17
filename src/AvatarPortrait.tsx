import { useEffect, useRef } from 'react'

type Gaze = { x: number; y: number }

type Props = {
  gaze: { current: Gaze }
  eyesOnly?: boolean
  videoLayout?: boolean
  blinkEnabled?: boolean
}

type Box = [x: number, y: number, width: number, height: number]

// Every coordinate below is measured in the original 1017 × 1547 portrait, now split into
// public/avatar-body.png and public/avatar-head.png.
//
// Each eye is built from two small pre-rendered layers (see public/eyes):
//   sclera  – the eye opening with the iris, its outline and its white rim light painted out,
//             so nothing of the old iris can be left behind when the new one moves.
//   iris    – the iris on its own (rim light included) with a soft round edge.
// `opening` is the visible eye shape (lid line to lid line). Both layers are clipped to it,
// so the moving iris always slides under the lashes and eyelids instead of over them.
type Eye = {
  sclera: string
  iris: string
  scleraBox: Box
  irisBox: Box
  opening: [number, number][]
}

const eyes: Eye[] = [
  {
    sclera: '/eyes/eye-l-sclera.png',
    iris: '/eyes/eye-l-iris.png',
    scleraBox: [305, 413, 135, 91],
    irisBox: [337, 408, 98, 98],
    opening: [[308.5, 449.5], [308.5, 460.5], [311.5, 469.5], [316.5, 478.5], [323.5, 486.5], [333.5, 492.5], [359.5, 499.5], [389.5, 500.5], [396.5, 497.5], [398.5, 498.5], [410.5, 495.5], [427.5, 486.5], [433.5, 479.5], [436.5, 470.5], [433.5, 456.5], [421.5, 432.5], [417.5, 427.5], [408.5, 421.5], [391.5, 416.5], [380.5, 416.5], [379.5, 417.5], [355.5, 416.5], [340.5, 420.5], [331.5, 424.5], [321.5, 431.5], [314.5, 438.5]],
  },
  {
    sclera: '/eyes/eye-r-sclera.png',
    iris: '/eyes/eye-r-iris.png',
    scleraBox: [556, 410, 137, 92],
    irisBox: [563, 407, 98, 98],
    opening: [[559.5, 475.5], [561.5, 480.5], [579.5, 490.5], [585.5, 491.5], [593.5, 495.5], [598.5, 494.5], [604.5, 496.5], [631.5, 497.5], [632.5, 498.5], [652.5, 493.5], [660.5, 493.5], [665.5, 489.5], [667.5, 485.5], [675.5, 484.5], [681.5, 481.5], [681.5, 474.5], [683.5, 468.5], [689.5, 458.5], [688.5, 449.5], [680.5, 437.5], [670.5, 427.5], [658.5, 419.5], [646.5, 415.5], [634.5, 413.5], [615.5, 413.5], [612.5, 415.5], [605.5, 415.5], [586.5, 424.5], [581.5, 429.5], [574.5, 442.5], [569.5, 446.5], [561.5, 460.5], [562.5, 469.5]],
  },
]

const videoEyeBoxes: { scleraBox: Box; irisBox: Box }[] = [
  { scleraBox: [309, 392, 150, 108], irisBox: [346, 405, 76, 82] },
  { scleraBox: [585, 390, 150, 108], irisBox: [610, 405, 76, 82] },
]

const videoEyes: Eye[] = eyes.map((eye, index) => {
  const [oldX, oldY, oldWidth, oldHeight] = eye.scleraBox
  const { scleraBox, irisBox } = videoEyeBoxes[index]
  return {
    ...eye,
    scleraBox,
    irisBox,
    opening: eye.opening.map(([x, y]): [number, number] => [
      scleraBox[0] + ((x - oldX) / oldWidth) * scleraBox[2],
      scleraBox[1] + ((y - oldY) / oldHeight) * scleraBox[3],
    ]),
  }
})

const PORTRAIT_WIDTH = 1017
const PORTRAIT_HEIGHT = 1547

function loadImage(src: string) {
  const image = new Image()
  image.decoding = 'async'
  image.src = src
  return image
}

export default function AvatarPortrait({ gaze, eyesOnly = false, videoLayout = false, blinkEnabled = true }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d', { alpha: true })
    if (!canvas || !context) return

    const layers = (videoLayout ? videoEyes : eyes).map((eye) => ({
      eye,
      sclera: loadImage(eye.sclera),
      iris: loadImage(eye.iris),
      clip: (() => {
        const path = new Path2D()
        eye.opening.forEach(([x, y], index) => (index === 0 ? path.moveTo(x, y) : path.lineTo(x, y)))
        path.closePath()
        return path
      })(),
    }))

    const isReady = (image: HTMLImageElement) => image.complete && image.naturalWidth > 0
    const smooth = { x: 0, y: 0 }
    let lastWidth = 0
    let lastHeight = 0
    let lastX = Number.NaN
    let lastY = Number.NaN
    let lastBlinkOpen = 1
    let lastTime = performance.now()
    let blinkStartedAt = 0
    let blinkOpen = 1
    let nextBlinkAt = lastTime + 2400 + Math.random() * 2600
    let frame = 0

    const render = (time: number) => {
      frame = window.requestAnimationFrame(render)

      if (blinkEnabled && time >= nextBlinkAt) {
        blinkStartedAt = time
        nextBlinkAt = time + 3000 + Math.random() * 2800
      }
      if (blinkStartedAt) {
        const blinkElapsed = time - blinkStartedAt
        if (blinkElapsed >= 205) {
          blinkStartedAt = 0
          blinkOpen = 1
        } else if (blinkElapsed < 68) {
          const closeProgress = blinkElapsed / 68
          blinkOpen = 1 - closeProgress * closeProgress * (3 - 2 * closeProgress)
        } else if (blinkElapsed < 96) {
          blinkOpen = 0
        } else {
          const openProgress = (blinkElapsed - 96) / 109
          blinkOpen = openProgress * openProgress * (3 - 2 * openProgress)
        }
      }

      // clientWidth/Height ignore the stage's 3D tilt; getBoundingClientRect does not,
      // which made the canvas resize (and clear) on every pointer move.
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const ready = layers.every((layer) => isReady(layer.sclera) && isReady(layer.iris))
      if (!ready || width <= 0 || height <= 0) return

      // Ease toward the pointer so the iris glides instead of snapping.
      const elapsed = Math.min(time - lastTime, 64)
      lastTime = time
      const ease = 1 - Math.exp(-elapsed / 55)
      smooth.x += (gaze.current.x - smooth.x) * ease
      smooth.y += (gaze.current.y - smooth.y) * ease
      if (Math.abs(gaze.current.x - smooth.x) < 0.0005) smooth.x = gaze.current.x
      if (Math.abs(gaze.current.y - smooth.y) < 0.0005) smooth.y = gaze.current.y

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
      const pixelWidth = Math.round(width * pixelRatio)
      const pixelHeight = Math.round(height * pixelRatio)
      const resized = canvas.width !== pixelWidth || canvas.height !== pixelHeight
      if (resized) {
        canvas.width = pixelWidth
        canvas.height = pixelHeight
      }

      // Nothing moved and nothing was resized: keep the last frame.
      const blinkChanged = Math.abs(blinkOpen - lastBlinkOpen) > 0.005
      if (!resized && width === lastWidth && height === lastHeight && smooth.x === lastX && smooth.y === lastY && !blinkChanged) return
      lastWidth = width
      lastHeight = height
      lastX = smooth.x
      lastY = smooth.y
      lastBlinkOpen = blinkOpen

      // Draw directly in source-portrait coordinates.
      const scaleX = pixelWidth / PORTRAIT_WIDTH
      const scaleY = pixelHeight / PORTRAIT_HEIGHT
      context.setTransform(scaleX, 0, 0, scaleY, 0, 0)
      context.clearRect(0, 0, PORTRAIT_WIDTH, PORTRAIT_HEIGHT)
      context.imageSmoothingEnabled = true
      context.imageSmoothingQuality = 'high'

      // Same travel as before (about 1.2% of the portrait width, 0.3% of its height), in source pixels.
      const cssScaleX = width / PORTRAIT_WIDTH
      const cssScaleY = height / PORTRAIT_HEIGHT
      const shiftX = smooth.x * Math.min(PORTRAIT_WIDTH * 0.012, 7 / cssScaleX)
      const shiftY = smooth.y * Math.min(PORTRAIT_HEIGHT * 0.003, 2.5 / cssScaleY)

      layers.forEach(({ eye, sclera, iris, clip }) => {
        context.save()
        context.clip(clip)
        if (blinkOpen < 0.999) {
          const [, eyeTop, , eyeHeight] = eye.scleraBox
          const lid = context.createLinearGradient(0, eyeTop, 0, eyeTop + eyeHeight)
          lid.addColorStop(0, '#e7a17d')
          lid.addColorStop(0.55, '#efaa83')
          lid.addColorStop(1, '#e89174')
          context.fillStyle = lid
          context.fill(clip)
        }

        if (blinkOpen > 0.025) {
          const [, eyeTop, , eyeHeight] = eye.scleraBox
          const eyeCenter = eyeTop + eyeHeight / 2
          context.save()
          context.translate(0, eyeCenter)
          context.scale(1, blinkOpen)
          context.translate(0, -eyeCenter)
          context.drawImage(sclera, ...eye.scleraBox)
          context.drawImage(iris, eye.irisBox[0] + shiftX, eye.irisBox[1] + shiftY, eye.irisBox[2], eye.irisBox[3])
          context.restore()
        }

        if (blinkOpen < 0.42) {
          const [eyeLeft, eyeTop, eyeWidth, eyeHeight] = eye.scleraBox
          context.beginPath()
          context.moveTo(eyeLeft + eyeWidth * 0.08, eyeTop + eyeHeight * 0.54)
          context.quadraticCurveTo(eyeLeft + eyeWidth * 0.5, eyeTop + eyeHeight * 0.69, eyeLeft + eyeWidth * 0.92, eyeTop + eyeHeight * 0.52)
          context.strokeStyle = `rgba(91, 55, 47, ${Math.min(0.78, (0.42 - blinkOpen) * 2)})`
          context.lineWidth = 3.5
          context.lineCap = 'round'
          context.stroke()
        }
        context.restore()
      })
    }

    frame = window.requestAnimationFrame(render)
    return () => window.cancelAnimationFrame(frame)
  }, [blinkEnabled, gaze, videoLayout])

  if (eyesOnly) {
    return <canvas ref={canvasRef} className="avatar-canvas avatar-canvas--eyes-only" aria-hidden="true" />
  }

  return (
    <>
      <img
        className="avatar-layer avatar-layer--body"
        src="/avatar-body.png"
        alt="3D illustration of Myka Perez wearing glasses and a black suit"
      />
      {/* The head layer and the eye canvas share one wrapper so the eyes move with the head. */}
      <div className="avatar-head">
        <img className="avatar-layer avatar-layer--head" src="/avatar-head.png" alt="" />
        <canvas ref={canvasRef} className="avatar-canvas" aria-hidden="true" />
        <div className="avatar-glow" aria-hidden="true" />
      </div>
      {/* Desk + laptop (seen from the front) hide her crossed arms; they slide up in work mode. */}
      <div className="avatar-desk" aria-hidden="true">
        <div className="desk-top" />
        <div className="desk-laptop"><span className="desk-laptop-logo" /></div>
        <div className="desk-mug"><i /><i /><i /></div>
      </div>
    </>
  )
}

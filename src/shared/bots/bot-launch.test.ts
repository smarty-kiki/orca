import { describe, expect, it } from 'vitest'
import { BotLaunchSchema, botLaunchWithArguments, botLaunchWithPicks } from './bot-launch'

const modelPick = (value: string) => ({ modelId: value, optionId: 'model', value })

describe('botLaunchWithPicks', () => {
  it('keeps the effort through a model pick and back', () => {
    const opus = { model: 'claude-opus-5-5', options: { effort: 'medium' } }
    const sonnet = botLaunchWithPicks('claude', opus, [modelPick('claude-sonnet-5-5')])
    expect(botLaunchWithPicks('claude', sonnet, [modelPick('claude-opus-5-5')])).toEqual(opus)
  })

  it('drops an option the new model does not offer', () => {
    const opus = { model: 'opus', options: { effort: 'medium', fastMode: 'true' } }
    expect(botLaunchWithPicks('claude', opus, [modelPick('sonnet')])).toEqual({
      model: 'sonnet',
      options: { effort: 'medium' }
    })
  })

  it('drops a value the new model does not offer', () => {
    expect(
      botLaunchWithPicks('codex', { model: 'gpt-5.6-sol', options: { effort: 'ultra' } }, [
        modelPick('gpt-5.5')
      ])
    ).toEqual({ model: 'gpt-5.5' })
  })

  it('drops an effort the agent only confirms at send', () => {
    expect(
      botLaunchWithPicks('dsh', { model: 'a', options: { effort: 'high' } }, [modelPick('b')])
    ).toEqual({ model: 'b' })
  })

  it('keeps arguments through a pick and clears them without losing the other choices', () => {
    const launch = {
      model: 'claude-opus-5-5',
      options: { effort: 'medium' },
      arguments: '--add-dir "my folder"'
    }
    const picked = botLaunchWithPicks('claude', launch, [modelPick('claude-sonnet-5-5')])
    expect(picked).toEqual({ ...launch, model: 'claude-sonnet-5-5' })
    expect(botLaunchWithArguments(picked, '')).toEqual({
      model: 'claude-sonnet-5-5',
      options: { effort: 'medium' }
    })
    expect(botLaunchWithArguments(undefined, '--flag')).toEqual({ arguments: '--flag' })
    expect(botLaunchWithArguments(undefined, '   ')).toBeNull()
  })

  it('rejects control characters in arguments', () => {
    expect(BotLaunchSchema.safeParse({ arguments: '--flag\nnext' }).success).toBe(false)
    expect(BotLaunchSchema.safeParse({ arguments: '--flag '.repeat(700) }).success).toBe(false)
  })
})

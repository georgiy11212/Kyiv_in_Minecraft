import { world, system } from "@minecraft/server";

const WEATHER_PRESETS = {
  clear: { weather: "Clear", fog: "kyiv:clear_atmosphere", label: "Ясно над Киевом" },
  rain: { weather: "Rain", fog: "kyiv:overcast_fog", label: "Пасмурно и дождь" },
  storm: { weather: "Thunder", fog: "kyiv:storm_fog", label: "Гроза и плотный туман" },
  mist: { weather: "Clear", fog: "kyiv:morning_mist", label: "Густой утренний туман" }
};

function applyWeatherPreset(key) {
  const preset = WEATHER_PRESETS[key];
  if (!preset) return false;

  const overworld = world.getDimension("overworld");
  overworld.runCommand(`weather ${preset.weather} 6000`);

  for (const player of world.getAllPlayers()) {
    player.runCommand(`fog @s remove kyiv_weather`);
    player.runCommand(`fog @s push ${preset.fog} kyiv_weather`);
    player.sendMessage(`§b[Киев Погода]§r ${preset.label}`);
  }
  return true;
}

// Автосмена погоды каждые 5 минут (6000 тиков)
system.runInterval(() => {
  const keys = Object.keys(WEATHER_PRESETS);
  const randomKey = keys[Math.floor(Math.random() * keys.length)];
  applyWeatherPreset(randomKey);
}, 6000);

// Команды в чате: !weather clear | rain | storm | mist
world.beforeEvents.chatSend.subscribe((event) => {
  const msg = event.message.trim().toLowerCase();
  if (!msg.startsWith("!weather")) return;

  event.cancel = true;
  const arg = msg.split(" ")[1];

  system.run(() => {
    if (!applyWeatherPreset(arg)) {
      event.sender.sendMessage("§eДоступно: §f!weather clear, rain, storm, mist");
    }
  });
});

// Начальная атмосфера при входе
world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (initialSpawn) {
    player.runCommand(`fog @s push kyiv:clear_atmosphere kyiv_weather`);
  }
});

require("dotenv").config();
const { 
    Client, 
    GatewayIntentBits, 
    EmbedBuilder 
} = require("discord.js");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildInvites
    ]
});

// שמירת מצב ההזמנות
let invitesCache = new Map();

client.on("ready", async () => {
    const guild = client.guilds.cache.get(process.env.GUILD_ID);

    if (!guild) return console.log("Guild not found!");

    const guildInvites = await guild.invites.fetch();
    invitesCache = new Map(guildInvites.map(inv => [inv.code, inv.uses]));

    console.log(`Bot is online! Logged in as ${client.user.tag}`);
});

client.on("guildMemberAdd", async member => {
    const channel = member.guild.channels.cache.get(process.env.CHANNEL_ID);
    if (!channel) return;

    const newInvites = await member.guild.invites.fetch();
    const usedInvite = newInvites.find(
        inv => inv.uses > (invitesCache.get(inv.code) || 0)
    );

    invitesCache = new Map(newInvites.map(inv => [inv.code, inv.uses]));

    const inviter = usedInvite?.inviter ? `<@${usedInvite.inviter.id}>` : "לא זוהה";
    const uses = usedInvite?.uses || 0;
    const inviteCode = usedInvite?.code || "לא זמין";

    const joinDate = new Date().toLocaleString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });

    const embed = new EmbedBuilder()
        .setColor("#55acee")
        .setTitle("!ברוך הבא לשרת 👋")
        .setDescription(`<@${member.id}> הצטרף אלינו עכשיו.`)
        .addFields(
            {
                name: "⏰ נכנסת בתאריך",
                value: joinDate,
                inline: false
            },
            {
                name: "✉️ פרטי ההזמנה",
                value:
                    `קוד הזמנה: **${inviteCode}**\n` +
                    `הוזמן ע״י: **${inviter}**\n` +
                    `שימושים כעת: **${uses}**`,
                inline: false
            }
        )
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setFooter({
            text: `${member.guild.name} | ${new Date().toLocaleDateString()}`,
        });

    channel.send({ embeds: [embed] });
});

client.login(process.env.TOKEN);

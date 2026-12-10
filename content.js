/* =============================================================================
   content.js — everything you will want to edit regularly lives in this file:
   the carousel selection, the tag order, and the list of projects.

   (Your name, tagline, intro, e-mail and social links are plain text in
   index.html. Colours and fonts are at the top of style.css.)

   HOW TO ADD A PROJECT
     Copy any block inside `projects` below, paste it where you want it to
     appear, and change the fields. Projects are shown in the order they are
     written here. Don't forget the comma after the closing brace.
     CONTENT-GUIDE.md (in this folder) explains how to write each field so
     every entry reads the same way, and has a blank template to copy.

   FIELDS
     id           Short unique name, lowercase, no spaces ('kickback-slug').
                  It becomes the link to the project (yoursite.com/#kickback-slug)
                  and is what you use in `featured` below.
     title        The project name.
     year         When you worked on it: '2016', or a range: '2021–2024'.
                  Shown above the title, together with `role`.
     role         Your role, like a job title: 'Narrative Designer'.
                  Several roles: 'Game Designer, Programmer'.
     subtitle     One line under the title: what the game IS (genre + hook).
     media        The header image or video. Use one of:
                    'media/my-image.jpg'      image or GIF (a file in the media/ folder, or a full web address)
                    'media/trailer.mp4'       a video file (mp4 / webm)
                    'youtube:VIDEO_ID'        a YouTube video  (the ID is the bit after "v=" in its address)
                    'vimeo:VIDEO_ID'          a Vimeo video    (the number at the end of its address)
                  Leave it out and the project is shown without a header.
     thumb        Optional. A still picture used in the carousel (and as the
                  cover of a video). Images and YouTube videos get one
                  automatically; Vimeo and mp4 videos need one if you want a picture.
     fit          Optional. 'cover' crops the media to fill its frame (default),
                  'contain' shows it whole, with dark bars if the shape differs.
                  Handy for square or vertical images.
     alt          Optional. Describes the image for screen readers (defaults to the title).
     description  The text. Leave a blank line between paragraphs. Plain text,
                  except links: [words to click](https://address).
     tags         The filter tags. Any text works; a new tag appears in the
                  tag bar by itself. Spell it identically everywhere you use it.
     links        Optional. Buttons under the text: { label: 'Play on itch.io', url: 'https://…' }
     minor        Optional. Write  minor: true  for smaller things (jams, coursework,
                  side projects). They are shown after all the main projects,
                  in a "Smaller projects" section with half-size cards.
                  Visitors don't see this as a tag.

   Open the browser console (F12) if something doesn't show up: the site prints
   a warning there for typical mistakes (missing or duplicated ids, etc.).
   ============================================================================= */

const PORTFOLIO = {

  /* ---------------------------------------------------------------------------
     CAROUSEL
     The projects shown in the carousel at the top, in this order. Use the `id`
     of any project from the list below. Clicking a slide jumps to that project.
     --------------------------------------------------------------------------- */
  featured: [
    'kickback-slug',
    'whodunit-padma',
    'drip',
    'domus',
    'tevi',
    'tilt',
  ],

  /* ---------------------------------------------------------------------------
     TAG BAR — tag groups
     Each group gets its own colour (set in style.css, "Tag colours").
     Tags appear in the tag bar group by group, in the order written here.
     A tag that is used by a project but not listed in any group still works:
     it comes last, in grey.
       domain  what I did (knowledge domain)        → orange
       kind    what kind of project it is           → green
       team    who made it / in what setting        → blue
       tech    platforms and technology             → purple
     Move a tag to another group by moving its line.
     A tag only appears in the tag bar once at least one project uses it.
     --------------------------------------------------------------------------- */
  tagGroups: {
    domain: [
      'Narrative Design',
	  'Games Writing',
      'Game Design',
      'Programming',
      'Art & Animation',
	  'Production',
    ],
    kind: [
      'Serious Games',
      'Experimental',
      'Installation',
      'Game Jam',
    ],
    team: [
      'Solo Project',
      'Team Project',
      'Research Project',
    ],
    tech: [
      'PC',
      'Mobile',
      'VR',
      'Unity',
      'Unreal Engine',
    ],
  },

  /* ---------------------------------------------------------------------------
     OPTIONS
     pageSize   How many projects are added each time the visitor scrolls near
                the bottom of the list (the list keeps loading as you scroll).
     tagMatch   What happens when several tags are selected:
                  'all' → show only projects that have ALL of the selected tags
                          (each click narrows the list; tags that would leave
                          nothing to show are greyed out)
                  'any' → show projects that have AT LEAST ONE of the selected tags
     carouselSeconds  How long each featured project stays before the carousel
                moves on by itself. 0 = never moves by itself.
     --------------------------------------------------------------------------- */
  options: {
    pageSize: 6,
    tagMatch: 'all',
    carouselSeconds: 6,
  },

  /* ---------------------------------------------------------------------------
     PROJECTS
     --------------------------------------------------------------------------- */
  projects: [
  
      {
      id: 'The-Abbess-Garden',
      title: 'The Abbess Garden',
      year: '2026',
      role: 'Games Writer and Narrative consultating',
      subtitle: 'Historical gardening game set in 1600 France',
      media: 'youtube:k9Ev5IvVkJE',
      description: `
        Deep gardening mechanics on the foreground of a spy mistery and a queer love story.

        After an initial consultation helping to outline the story and design the narrative delivery system, I wrote all the dialogues. This required a deep research process in order to give authentic voices to the historical characters. I go in some detail in this on an [AMAZE hypertalk](https://youtu.be/L7sWYD5r5cw?t=527).
      `,
      tags: ['Narrative Design', 'Games Writing', 'Team Project', 'Unity', 'PC'],
      links: [
        { label: 'Play on Steam', url: 'https://store.steampowered.com/app/3411970/The_Abbess_Garden/' },
      ],
    },

    {
      id: 'kickback-slug',
      title: 'Kickback Slug – Cosmic Courier',
	  year: '2023',
	  role: 'Lead Narrative designer',
      subtitle: 'Precision platformer – I curated narrative and some game design',
      media: 'youtube:lExIt5QNUWs',
      description: `
        Worked with Kittens in Timespace on this precision platformer, curating narrative design, cinematic direction, VO direction, and some game design as needed to help serve the narrative and core design.
      `,
      tags: ['Narrative Design', 'Game Design', 'PC', 'Team Project'],
      links: [
        { label: 'Wishlist on Steam', url: 'https://store.steampowered.com/app/1814250/Kickback_Slug_Cosmic_Courier/' },
      ],
    },

    {
      id: 'recess',
      title: 'Recess',
      subtitle: 'UE4 project currently finalist in the Life.Love competition',
      media: 'youtube:kkLvmYw3MSI',
      description: `
        Explore a procedurally populated school of dynamically communicating students. Entirely made in UE4 after being selected as a finalist for the Life.Love design competition organised by the JenniferAnn Foundation.
      `,
      tags: ['Experimental', 'Unreal Engine', 'PC', 'Solo Project'],
      links: [
        { label: 'Download and play (.exe)', url: 'https://drive.google.com/open?id=0B1Ew00SAbVtoVzRMMXd1TFFtUnM' },
      ],
    },

    {
      id: 'tevi',
      title: 'Tevi',
      subtitle: 'Unity garden management mobile game',
      media: 'youtube:iwBA--nuzsU',
      description: `
        Tevi is a mobile management game asking players to sustainably take care of a garden on Mars. It features a garden that evolves naturally using cellular automata algorithms, and a plant-recognising technology linking the game with the real world.

        To get more items, players can take pictures of real plants and discover what kind of plant it is, in a sort of subversion of free to play mechanics.

        Tevi is being developed at Falmouth University, during my work for the MetaMakers research institute and in collaboration with the Eden Project.
      `,
      tags: ['Serious Games', 'Unity', 'Mobile', 'Team Project', 'Research Project'],
      links: [
        { label: 'Play on Google Play', url: 'https://play.google.com/store/apps/details?id=com.MMInstitute.Tevi' },
        { label: 'Play on iOS', url: 'https://itunes.apple.com/gb/app/tevi/id1451988673?mt=8' },
      ],
    },

    {
      id: 'tap-clicker',
      minor: true,
      title: 'Tap Clicker',
      subtitle: 'Unity simple mobile clicker game',
      media: 'media/tap-clicker.gif', // TODO WIX-MEDIA: was on Wix. Put your local file at this path (or change the path). (square GIF)
      fit: 'contain', // square GIF
      alt: 'Gameplay of Tap Clicker',
      description: `
        Worked on this during the Christmas holidays as a way to play with Unity Ads and Analytics. Also a way to experiment with a pure abstraction of a now common mechanic. The result is this quite straightforward and to the point clicker game that I was able to publish on Google Play.
      `,
      tags: ['Game Design', 'Programming', 'Unity', 'Mobile', 'Solo Project'],
      links: [
        { label: 'Play on Google Play', url: 'https://play.google.com/store/apps/details?id=com.Gio.TapClicker' },
      ],
    },

    {
      id: 'tilt',
	  minor: true,
      title: 'Tilt',
      subtitle: 'Exhibition game on painting together and biased AI',
      media: 'vimeo:285266868',
      thumb: 'https://i.vimeocdn.com/video/719904866-f8f98ad5c6da615163c7f6543d25b0fc2f5d256125fd6dd16215c0cce0dc5129-d_1280?region=us',
      description: `
        Developed as part of my work at the MetaMakers with Prof. Simon Colton. Played on a massive touch screen, where players collaborate to paint an artwork following UI prompts. An AI robot judges their performance after every artwork. Showed at the Games & {performing} Arts International Festival 2018.
      `,
      tags: ['Experimental', 'Installation', 'Research Project'],
      links: [
        { label: 'Shown here', url: 'http://metamakersinstitute.com/gamesasarts/' },
      ],
    },

    {
      id: 'gundropper',
      minor: true,
      title: 'GunDropper',
      subtitle: 'VR Co-op wave shooter developed in GGJ 2018',
      media: 'media/gundropper.mp4', // TODO WIX-MEDIA: was on Wix. Put your local file at this path (or change the path). (720p gameplay video)
      thumb: 'media/gundropper-thumb.jpg', // TODO WIX-MEDIA: was on Wix. Put your local file at this path (or change the path). (still used as video cover + carousel picture)
      alt: 'GunDropper gameplay',
      description: `
        2 players, waves of enemies that can be shot only with the right colored weapon. Weapon colors change by passing the weapon to the other player through the portals on the floor.

        Developed in the Global Game Jam as a way to make use of a couple of HTC Vive provided by the local VR arcade company VR Trek. A game intended to be played in arcades and conferences.

        Developed entirely in Unity, I took care mostly of the environmental design.
      `,
      tags: ['Game Jam', 'Art & Animation', 'Unity', 'VR', 'Team Project'],
      links: [
        { label: 'GGJ link (might be an out of date build :P)', url: 'https://globalgamejam.org/2018/games/gundropper-vr' },
      ],
    },

    {
      id: 'mostascene',
      title: 'MostaScene',
      subtitle: 'Mobile game on exploring an area of Padova',
      media: 'media/mostascene.jpg', // TODO WIX-MEDIA: was on Wix. Put your local file at this path (or change the path). (square logo)
      fit: 'contain', // square logo
      alt: 'MostaScene logo',
      description: `
        Developed in the context of the project: Urban Histories Reloaded, on using games to try and represent areas that are sometimes victim of prejudices. I have worked on the design and coding of the game.
      `,
      tags: ['Serious Games', 'Game Design', 'Programming', 'Mobile', 'Team Project'],
      links: [
        { label: 'Play here (.apk)', url: 'https://www.urbanhistories.it/il-gioco/' },
      ],
    },

    {
      id: 'domus',
      title: 'Domus',
      subtitle: 'UE4 collaborative city management game',
      media: 'media/domus.jpg', // TODO WIX-MEDIA: was on Wix. Put your local file at this path (or change the path). (screenshot)
      alt: 'Screenshot of Domus',
      description: `
        Domus is a ‘slow’ city building game about the struggle to maintain relevance and authenticity of rural areas. Players manage residential real estate in a small town. Town and inhabitants are fully simulated and evolve based on players (limited) decisions. All changes leave a trace, renovating or demolishing property leaves pieces of the original building, people living somewhere will leave traces of their life there.

        Selected for the Game Happens festival.
      `,
      tags: ['Experimental', 'Unreal Engine', 'PC', 'Solo Project'],
      links: [
        { label: 'Download and play (.exe)', url: 'https://erik-256.itch.io/domus' },
      ],
    },

    {
      id: 'drip',
      title: 'Drip',
      subtitle: 'Serious VR city management game on the first Palestinian planned city',
      media: 'media/drip.jpg', // TODO WIX-MEDIA: was on Wix. Put your local file at this path (or change the path). (artwork)
      alt: 'Artwork for Drip',
      description: `
        Documentary game on the Israeli-Palestinian crisis. Developed with documentary filmmaker Kate Stonehill, Drip is an experiential journey through the West Bank about the first Palestinian planned city: Rawabi. The piece longs to inform on the real bureaucratic hurdles that prevent Rawabi to be completed. All this, using material shot by Kate Stonehill during production in her documentary on the same subject “Rawabi”. The project is currently being designed and looking for funding. In its latest iteration it's a VR city-building game.
      `,
      tags: ['Narrative Design', 'Serious Games', 'Game Design', 'VR', 'Team Project'],
    },

    {
      id: 'whodunit-padma',
      title: 'Whodunit Padma',
      subtitle: 'Point and click developed with Tranzfuser funding',
      media: 'youtube:b9VSIKIgfPE',
      description: `
        Narrative mystery game. We put together a proposal with a group of recent graduates and got selected for the first edition of Tranzfuser, which funded us for a three months effort to create a prototype. We later showcased that prototype at EGX 2016. Other than being the designated 'leader' of the group, I have curated the story and writing of the game.
      `,
      tags: ['Narrative Design', 'Production','Team Project'],
    },

    {
      id: 'volcanalia',
      minor: true,
      title: 'Volcanalia',
      subtitle: 'Unity Project developed during GGJ 2016',
      media: 'media/volcanalia.jpg', // TODO WIX-MEDIA: was on Wix. Put your local file at this path (or change the path). (screenshot)
      alt: 'Screenshot of Volcanalia',
      description: `
        Save the island from the volcano. Developed during the Global Game Jam 2016. I worked on the design and produced all art and animations.

        The objective of the game is to quickly scour the island to pick up animals and throw them in the volcano, so as to appease the gods and avoid the destruction of the island. While it plays in a somewhat hectic manner, I did put a fair amount of effort in designing the map, with a whole bunch of details and lore that would hopefully be more noticeable if one were to wander around a bit, ignoring the looming eruption.

        Move with WASD, pick up and throw animals by clicking.
      `,
      tags: ['Game Jam', 'Game Design', 'Art & Animation', 'Unity', 'PC', 'Team Project'],
      links: [
        { label: 'Download and Play (.exe)', url: 'https://globalgamejam.org/2016/games/volcanalia' },
      ],
    },

    {
      id: 'esol',
      title: 'ESol',
      subtitle: 'Unity project developed with EU funding',
      media: 'media/esol.gif', // TODO WIX-MEDIA: was on Wix. Put your local file at this path (or change the path). (vertical GIF; an .mp4 works too)
      fit: 'contain', // vertical (phone-shaped) GIF
      alt: 'Time-lapse of ESol gameplay',
      description: `
        Keep the flower alive despite pollution. I was part of the group that developed the initial pitch document that proceeded to win MyGeoss Call for Innovative Apps for the European Commission, which allowed us to finance full production and release of the game.

        Later I developed the main design with another designer, and produced all the animations in the final game. E-Sol is an educational game targeted to 4–8 years old in which the player has to take care of a plant through appointment mechanics and a multiplayer element. It sources pollution data from EU databases.
      `,
      tags: ['Serious Games', 'Game Design', 'Art & Animation', 'Unity', 'Mobile', 'Team Project'],
      links: [
        { label: 'Download and Play (.apk)', url: 'http://digitalearthlab.jrc.ec.europa.eu/app/e-sol-untold-rubies' },
      ],
    },

    {
      id: 'write-a-novel',
      minor: true,
      title: 'Write a Novel',
      subtitle: 'Management game on surviving as a Writer',
      media: 'media/write-a-novel.jpg', // TODO WIX-MEDIA: was on Wix. Put your local file at this path (or change the path). (screenshot)
      alt: 'Screenshot of Write a Novel',
      description: `
        Manage your needs to become a successful writer. Created in a week as coursework.

        “Write a Novel” is a management game in which you play as a writer trying to reach success by producing complete works, improving your skills and managing your survival needs.

        Use mouse to play. Click once on books to see their details. Double click to start a work session.
      `,
      tags: ['Game Design', 'PC', 'Solo Project'],
      links: [
        { label: 'Download and play (.exe)', url: 'https://drive.google.com/open?id=0B1Ew00SAbVtoN21XbFVvNk5sTGM' },
      ],
    },

  ],
};

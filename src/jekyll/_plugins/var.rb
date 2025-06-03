module Jekyll
    class ParseCustomVars < Liquid::Tag
        def initialize(tag_name, text, tokens)
            super
            @text = text # Variable name.
        end

        def render(context)
            "<span class=\"#{@text}\">#{@text}</span>"
        end
    end
end

Liquid::Template.register_tag("var", Jekyll::ParseCustomVars)

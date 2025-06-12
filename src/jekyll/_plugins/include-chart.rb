module Jekyll
    module Tags
        class IncludeChartTag < Liquid::Tag
            def initialize(tag_name, text, tokens)
                super
                params = text.split('!')
                @chart_name = params[0]
                @chart_class = params[1]
            end

            def render(context)
                return p <<HERE
<div class="#{@chart_class}">
    <canvas class="#{@chart_name}" style="border: none"></canvas>
</div>
HERE
              end
        end
    end
end

Liquid::Template.register_tag("include_chart", Jekyll::Tags::IncludeChartTag)
